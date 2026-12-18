import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import { SUGGESTED_TIME_WINDOWS } from '../../src/types/booking';
import { HttpError } from '../app';
import { loadVehicleByIdOrSlug } from '../db';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthedRequest,
} from '../middleware/auth';

const EGYPT_PHONE_REGEX = /^(\+?20)?0?1[0125]\d{8}$/;

const createAppointmentSchema = z.object({
  purpose: z.enum(['inspection', 'contract']),
  vehicleId: z.string().trim().min(1, 'يُرجى اختيار السيارة المرتبطة بالموعد.'),
  vehicleTitle: z.string().trim().optional(),
  vehiclePriceDisplay: z.string().trim().optional(),
  variantName: z.string().trim().optional(),
  branchId: z.enum(['ismailia', 'nasr-city']),
  branchNameAr: z.string().trim().optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'يُرجى اختيار تاريخ صحيح بصيغة YYYY-MM-DD.'),
  preferredTime: z.string().trim().min(3, 'يُرجى تحديد الفترة الزمنية المفضلة.'),
  customerName: z.string().trim().min(3, 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).'),
  customerPhone: z
    .string()
    .trim()
    .refine((val) => EGYPT_PHONE_REGEX.test(val.replace(/[\s\-()]/g, '')), {
      message: 'يُرجى إدخال رقم هاتف مصري صحيح.',
    }),
  customerEmail: z.string().trim().email().optional().or(z.literal('')),
  purchasePreference: z.enum(['cash', 'installment', 'discuss']).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['pending_confirmation', 'confirmed', 'completed', 'cancelled']),
});

interface DbAppointmentRow {
  id: string;
  reference_id: string;
  user_id: string | null;
  purpose: 'inspection' | 'contract';
  vehicle_id: string;
  vehicle_title: string;
  vehicle_price_display: string;
  variant_name: string | null;
  branch_id: 'ismailia' | 'nasr-city';
  branch_name_ar: string;
  preferred_date: string;
  preferred_time: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  purchase_preference: 'cash' | 'installment' | 'discuss' | null;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

function mapAppointmentRow(row: DbAppointmentRow) {
  return {
    id: row.id,
    referenceId: row.reference_id,
    userId: row.user_id ?? undefined,
    purpose: row.purpose,
    vehicleId: row.vehicle_id,
    vehicleTitle: row.vehicle_title,
    vehiclePriceDisplay: row.vehicle_price_display,
    variantName: row.variant_name ?? undefined,
    branchId: row.branch_id,
    branchNameAr: row.branch_name_ar,
    preferredDate: row.preferred_date,
    preferredTime: row.preferred_time,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email ?? undefined,
    purchasePreference: row.purchase_preference ?? undefined,
    notes: row.notes ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isSimulated: false,
  };
}

function generateReferenceId(purpose: 'inspection' | 'contract'): string {
  const prefix = purpose === 'inspection' ? 'GB-INSP' : 'GB-CONT';
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${rand}`;
}

export function createAppointmentsRouter(db: DatabaseSync): Router {
  const router = Router();
  const SLOT_CAPACITY = 3;

  // GET /api/v1/appointments/availability?branchId=ismailia&date=YYYY-MM-DD
  router.get('/availability', (req, res, next) => {
    const branchId = typeof req.query.branchId === 'string' ? req.query.branchId : 'ismailia';
    const date = typeof req.query.date === 'string' ? req.query.date : '';

    if (branchId !== 'ismailia' && branchId !== 'nasr-city') {
      next(new HttpError(400, 'INVALID_BRANCH', 'الفرع المختار غير صالح.'));
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      next(new HttpError(400, 'INVALID_DATE', 'يُرجى تمرير التاريخ بصيغة YYYY-MM-DD.'));
      return;
    }

    const rows = db
      .prepare(`
        SELECT preferred_time, COUNT(*) as count
        FROM appointments
        WHERE branch_id = ? AND preferred_date = ? AND status != 'cancelled'
        GROUP BY preferred_time
      `)
      .all(branchId, date) as Array<{ preferred_time: string; count: number }>;

    const countsBySlot = new Map<string, number>();
    for (const r of rows) {
      countsBySlot.set(r.preferred_time, Number(r.count));
    }

    const slots = SUGGESTED_TIME_WINDOWS.map((slot) => {
      const bookedCount = countsBySlot.get(slot) ?? 0;
      const remaining = Math.max(0, SLOT_CAPACITY - bookedCount);
      return {
        slot,
        bookedCount,
        capacity: SLOT_CAPACITY,
        remaining,
        available: remaining > 0,
      };
    });

    res.json({
      ok: true,
      data: {
        branchId,
        date,
        slots,
      },
    });
  });

  // POST /api/v1/appointments — Create inspection or contract appointment
  router.post('/', optionalAuth, (req: AuthedRequest, res, next) => {
    const parsed = createAppointmentSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          parsed.error.issues[0]?.message ?? 'بيانات الحجز غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const input = parsed.data;
    const todayIso = new Date().toISOString().slice(0, 10);
    if (input.preferredDate < todayIso) {
      next(new HttpError(400, 'INVALID_DATE', 'يُرجى اختيار تاريخ حالي أو قادم.'));
      return;
    }

    const vehicle = loadVehicleByIdOrSlug(db, input.vehicleId);
    const vehicleTitle =
      input.vehicleTitle ||
      (vehicle ? `${vehicle.brand} ${vehicle.model} ${vehicle.year}` : input.vehicleId);
    const vehiclePriceDisplay =
      input.vehiclePriceDisplay ||
      (vehicle?.priceEGP ? `${vehicle.priceEGP.toLocaleString('en-US')} ج.م` : 'السعر عند الاستفسار');
    const branchNameAr =
      input.branchNameAr || (input.branchId === 'ismailia' ? 'فرع الإسماعيلية' : 'فرع مدينة نصر');

    const id = `apt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const referenceId = generateReferenceId(input.purpose);
    const now = new Date().toISOString();
    const email = (input.customerEmail || req.user?.email || '').trim().toLowerCase() || null;

    db.prepare(`
      INSERT INTO appointments (
        id, reference_id, user_id, purpose, vehicle_id, vehicle_title,
        vehicle_price_display, variant_name, branch_id, branch_name_ar,
        preferred_date, preferred_time, customer_name, customer_phone,
        customer_email, purchase_preference, notes, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_confirmation', ?, ?)
    `).run(
      id,
      referenceId,
      req.user?.id ?? null,
      input.purpose,
      vehicle?.id ?? input.vehicleId,
      vehicleTitle,
      vehiclePriceDisplay,
      input.variantName ?? null,
      input.branchId,
      branchNameAr,
      input.preferredDate,
      input.preferredTime,
      input.customerName,
      input.customerPhone,
      email,
      input.purpose === 'contract' ? input.purchasePreference ?? 'discuss' : null,
      input.notes ?? null,
      now,
      now
    );

    const created = db
      .prepare('SELECT * FROM appointments WHERE id = ?')
      .get(id) as unknown as DbAppointmentRow;

    res.status(201).json({ ok: true, data: mapAppointmentRow(created) });
  });

  // GET /api/v1/appointments/my — Authenticated customer's own appointments
  router.get('/my', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const rows = db
      .prepare(`
        SELECT * FROM appointments
        WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) OR customer_phone = ?
        ORDER BY created_at DESC
      `)
      .all(user.id, user.email, user.phone) as unknown as DbAppointmentRow[];

    res.json({
      ok: true,
      data: rows.map(mapAppointmentRow),
    });
  });

  // PATCH /api/v1/appointments/:referenceId/cancel — Customer cancels own pending appointment
  router.patch('/:referenceId/cancel', requireAuth, (req: AuthedRequest, res, next) => {
    const refId = String(req.params.referenceId);
    const row = db
      .prepare('SELECT * FROM appointments WHERE reference_id = ?')
      .get(refId) as unknown as DbAppointmentRow | undefined;

    if (!row) {
      next(new HttpError(404, 'APPOINTMENT_NOT_FOUND', 'الموعد المطلوب غير موجود.'));
      return;
    }

    const user = req.user!;
    const ownsAppointment =
      user.role === 'admin' ||
      row.user_id === user.id ||
      (row.customer_email && row.customer_email.toLowerCase() === user.email.toLowerCase()) ||
      row.customer_phone === user.phone;

    if (!ownsAppointment) {
      next(new HttpError(403, 'FORBIDDEN', 'لا يمكنك إلغاء موعد يخص عميلاً آخر.'));
      return;
    }

    if (row.status === 'cancelled' || row.status === 'completed') {
      next(new HttpError(400, 'INVALID_TRANSITION', 'لا يمكن إلغاء هذا الموعد في حالته الحالية.'));
      return;
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE appointments SET status = ?, updated_at = ? WHERE reference_id = ?').run(
      'cancelled',
      now,
      refId
    );

    const updated = db
      .prepare('SELECT * FROM appointments WHERE reference_id = ?')
      .get(refId) as unknown as DbAppointmentRow;

    res.json({ ok: true, data: mapAppointmentRow(updated) });
  });

  // GET /api/v1/appointments — Admin list all appointments
  router.get('/', requireAuth, requireAdmin, (req, res) => {
    const clauses: string[] = [];
    const params: string[] = [];

    if (typeof req.query.status === 'string' && req.query.status) {
      clauses.push('status = ?');
      params.push(req.query.status);
    }
    if (typeof req.query.purpose === 'string' && req.query.purpose) {
      clauses.push('purpose = ?');
      params.push(req.query.purpose);
    }
    if (typeof req.query.branchId === 'string' && req.query.branchId) {
      clauses.push('branch_id = ?');
      params.push(req.query.branchId);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db
      .prepare(`SELECT * FROM appointments ${where} ORDER BY created_at DESC`)
      .all(...params) as unknown as DbAppointmentRow[];

    res.json({
      ok: true,
      data: rows.map(mapAppointmentRow),
    });
  });

  // PATCH /api/v1/appointments/:referenceId/status — Admin update appointment status
  router.patch('/:referenceId/status', requireAuth, requireAdmin, (req, res, next) => {
    const parsed = updateStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new HttpError(400, 'VALIDATION_ERROR', 'حالة الموعد غير صالحة.', parsed.error.issues));
      return;
    }

    const refId = String(req.params.referenceId);
    const now = new Date().toISOString();
    const result = db
      .prepare('UPDATE appointments SET status = ?, updated_at = ? WHERE reference_id = ?')
      .run(parsed.data.status, now, refId);

    if (result.changes === 0) {
      next(new HttpError(404, 'APPOINTMENT_NOT_FOUND', 'الموعد المطلوب غير موجود.'));
      return;
    }

    const updated = db
      .prepare('SELECT * FROM appointments WHERE reference_id = ?')
      .get(refId) as unknown as DbAppointmentRow;

    res.json({ ok: true, data: mapAppointmentRow(updated) });
  });

  return router;
}
