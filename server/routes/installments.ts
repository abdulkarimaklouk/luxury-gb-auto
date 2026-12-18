import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import {
  calculateInstallmentOptions,
  FINANCING_PROGRAMS,
} from '../../src/utils/installmentCalculator';
import { HttpError } from '../app';
import { loadVehicleByIdOrSlug } from '../db';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthedRequest,
} from '../middleware/auth';

const EGYPT_PHONE_REGEX = /^(\+?20)?0?1[0125]\d{8}$/;

const calculateSchema = z.object({
  vehicleId: z.string().optional(),
  variantId: z.string().optional(),
  vehiclePriceEGP: z.number().positive().optional(),
  condition: z.enum(['new', 'used']).optional(),
  year: z.number().int().min(2005).max(2030).optional(),
  downPaymentEGP: z.number().min(0),
  programId: z.enum(['standard', 'islamic', 'fast_track']).optional().default('standard'),
});

const createQuoteSchema = z.object({
  vehicleId: z.string().trim().min(1),
  variantId: z.string().trim().optional(),
  downPaymentEGP: z.number().positive(),
  months: z.number().int().min(12).max(84),
  programId: z.enum(['standard', 'islamic', 'fast_track']).optional().default('standard'),
  customerName: z.string().trim().min(3, 'يُرجى إدخال الاسم الكامل.'),
  customerPhone: z
    .string()
    .trim()
    .refine((val) => EGYPT_PHONE_REGEX.test(val.replace(/[\s\-()]/g, '')), {
      message: 'يُرجى إدخال رقم هاتف مصري صحيح.',
    }),
  notes: z.string().trim().max(1000).optional(),
});

const updateQuoteStatusSchema = z.object({
  status: z.enum(['new', 'reviewing', 'approved', 'closed']),
});

interface DbQuoteRow {
  id: string;
  reference_id: string;
  user_id: string | null;
  vehicle_id: string;
  vehicle_title: string;
  variant_id: string | null;
  variant_name: string | null;
  vehicle_price_egp: number;
  down_payment_egp: number;
  down_payment_percent: number;
  months: number;
  monthly_installment_egp: number;
  program_id: string;
  customer_name: string;
  customer_phone: string;
  notes: string | null;
  status: string;
  created_at: string;
}

function mapQuoteRow(row: DbQuoteRow) {
  return {
    id: row.id,
    referenceId: row.reference_id,
    userId: row.user_id ?? undefined,
    vehicleId: row.vehicle_id,
    vehicleTitle: row.vehicle_title,
    variantId: row.variant_id ?? undefined,
    variantName: row.variant_name ?? undefined,
    vehiclePriceEGP: row.vehicle_price_egp,
    downPaymentEGP: row.down_payment_egp,
    downPaymentPercent: row.down_payment_percent,
    months: row.months,
    monthlyInstallmentEGP: row.monthly_installment_egp,
    programId: row.program_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    notes: row.notes ?? undefined,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function createInstallmentsRouter(db: DatabaseSync): Router {
  const router = Router();

  // GET /api/v1/installments/programs
  router.get('/programs', (_req, res) => {
    res.json({
      ok: true,
      data: FINANCING_PROGRAMS,
    });
  });

  // POST /api/v1/installments/calculate
  router.post('/calculate', (req, res, next) => {
    const parsed = calculateSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          'يُرجى إدخال بيانات تقسيط صحيحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const input = parsed.data;
    let vehiclePriceEGP = input.vehiclePriceEGP;
    let condition = input.condition ?? 'new';
    let year = input.year ?? new Date().getFullYear();

    if (input.vehicleId) {
      const vehicle = loadVehicleByIdOrSlug(db, input.vehicleId);
      if (!vehicle) {
        next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المختارة غير موجودة.'));
        return;
      }

      const variant = input.variantId
        ? vehicle.variants?.find((v) => v.id === input.variantId)
        : vehicle.variants?.[0];

      vehiclePriceEGP =
        vehiclePriceEGP ?? variant?.officialPriceEGP ?? vehicle.priceEGP ?? 1000000;
      condition = vehicle.condition;
      year = vehicle.year;
    }

    if (!vehiclePriceEGP) {
      next(
        new HttpError(
          400,
          'MISSING_PRICE',
          'يُرجى تحديد معرف السيارة أو سعر السيارة لحساب خطط التقسيط.'
        )
      );
      return;
    }

    const result = calculateInstallmentOptions({
      vehiclePriceEGP,
      condition,
      year,
      requestedDownPaymentEGP: input.downPaymentEGP,
      programId: input.programId,
    });

    res.json({
      ok: true,
      data: result,
    });
  });

  // POST /api/v1/installments/quotes — Save a customer's calculated installment quote in SQLite
  router.post('/quotes', optionalAuth, (req: AuthedRequest, res, next) => {
    const parsed = createQuoteSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          parsed.error.issues[0]?.message ?? 'بيانات طلب التقسيط غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const input = parsed.data;
    const vehicle = loadVehicleByIdOrSlug(db, input.vehicleId);
    if (!vehicle) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المختارة غير موجودة.'));
      return;
    }

    const variant = input.variantId
      ? vehicle.variants?.find((v) => v.id === input.variantId)
      : vehicle.variants?.[0];
    const vehiclePriceEGP = variant?.officialPriceEGP ?? vehicle.priceEGP ?? 1000000;

    const calc = calculateInstallmentOptions({
      vehiclePriceEGP,
      condition: vehicle.condition,
      year: vehicle.year,
      requestedDownPaymentEGP: input.downPaymentEGP,
      programId: input.programId,
    });

    const chosenPlan =
      calc.plans.find((p) => p.months === input.months) ?? calc.plans[calc.plans.length - 1];

    const id = `qt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const referenceId = `GB-FIN-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = new Date().toISOString();
    const vehicleTitle = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`;

    db.prepare(`
      INSERT INTO installment_quotes (
        id, reference_id, user_id, vehicle_id, vehicle_title, variant_id, variant_name,
        vehicle_price_egp, down_payment_egp, down_payment_percent, months,
        monthly_installment_egp, program_id, customer_name, customer_phone, notes, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
    `).run(
      id,
      referenceId,
      req.user?.id ?? null,
      vehicle.id,
      vehicleTitle,
      variant?.id ?? null,
      variant?.nameAr ?? vehicle.trim ?? null,
      calc.vehiclePriceEGP,
      calc.effectiveDownPaymentEGP,
      calc.effectiveDownPaymentPercent,
      chosenPlan.months,
      chosenPlan.monthlyInstallmentEGP,
      input.programId,
      input.customerName,
      input.customerPhone,
      input.notes ?? null,
      createdAt
    );

    const row = db
      .prepare('SELECT * FROM installment_quotes WHERE id = ?')
      .get(id) as unknown as DbQuoteRow;

    res.status(201).json({ ok: true, data: mapQuoteRow(row) });
  });

  // GET /api/v1/installments/quotes/my — Authenticated customer's saved quotes
  router.get('/quotes/my', requireAuth, (req: AuthedRequest, res) => {
    const rows = db
      .prepare(
        'SELECT * FROM installment_quotes WHERE user_id = ? OR customer_phone = ? ORDER BY created_at DESC'
      )
      .all(req.user!.id, req.user!.phone) as unknown as DbQuoteRow[];

    res.json({ ok: true, data: rows.map(mapQuoteRow) });
  });

  // GET /api/v1/installments/quotes — Admin list all installment quotes
  router.get('/quotes', requireAuth, requireAdmin, (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM installment_quotes ORDER BY created_at DESC')
      .all() as unknown as DbQuoteRow[];

    res.json({ ok: true, data: rows.map(mapQuoteRow) });
  });

  // PATCH /api/v1/installments/quotes/:referenceId/status — Admin update installment quote status
  router.patch('/quotes/:referenceId/status', requireAuth, requireAdmin, (req, res, next) => {
    const parsed = updateQuoteStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new HttpError(400, 'VALIDATION_ERROR', 'حالة طلب التقسيط غير صالحة.', parsed.error.issues));
      return;
    }

    const refId = String(req.params.referenceId);
    const result = db
      .prepare('UPDATE installment_quotes SET status = ? WHERE reference_id = ?')
      .run(parsed.data.status, refId);

    if (result.changes === 0) {
      next(new HttpError(404, 'QUOTE_NOT_FOUND', 'طلب التقسيط المطلوب غير موجود.'));
      return;
    }

    res.json({ ok: true, data: { referenceId: refId, status: parsed.data.status } });
  });

  return router;
}
