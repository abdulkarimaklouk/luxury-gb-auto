import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../app';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthedRequest,
} from '../middleware/auth';

const EGYPT_PHONE_REGEX = /^(\+?20)?0?1[0125]\d{8}$/;

const createInquirySchema = z.object({
  customerName: z.string().trim().min(3, 'يُرجى إدخال الاسم الكامل.'),
  customerPhone: z
    .string()
    .trim()
    .refine((val) => EGYPT_PHONE_REGEX.test(val.replace(/[\s\-()]/g, '')), {
      message: 'يُرجى إدخال رقم هاتف مصري صحيح.',
    }),
  message: z.string().trim().min(8, 'يُرجى كتابة استفسارك باختصار (8 أحرف على الأقل).').max(2000),
  vehicleId: z.string().trim().optional(),
  source: z
    .enum(['contact_page', 'installment_quote', 'vehicle_inquiry'])
    .optional()
    .default('contact_page'),
});

const updateInquiryStatusSchema = z.object({
  status: z.enum(['new', 'contacted', 'closed']),
});

export function createInquiriesRouter(db: DatabaseSync): Router {
  const router = Router();

  // POST /api/v1/inquiries
  router.post('/', optionalAuth, (req: AuthedRequest, res, next) => {
    const parsed = createInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          parsed.error.issues[0]?.message ?? 'بيانات الاستفسار غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const id = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const referenceId = `GB-INQ-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = new Date().toISOString();
    const { customerName, customerPhone, message, vehicleId, source } = parsed.data;

    db.prepare(`
      INSERT INTO inquiries (
        id, reference_id, user_id, vehicle_id, customer_name,
        customer_phone, message, source, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
    `).run(
      id,
      referenceId,
      req.user?.id ?? null,
      vehicleId ?? null,
      customerName,
      customerPhone,
      message,
      source,
      createdAt
    );

    res.status(201).json({
      ok: true,
      data: {
        id,
        referenceId,
        customerName,
        customerPhone,
        message,
        vehicleId: vehicleId ?? undefined,
        source,
        status: 'new',
        createdAt,
      },
    });
  });

  // GET /api/v1/inquiries — Admin list
  router.get('/', requireAuth, requireAdmin, (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM inquiries ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];

    res.json({
      ok: true,
      data: rows.map((row) => ({
        id: String(row.id),
        referenceId: String(row.reference_id),
        userId: row.user_id ? String(row.user_id) : undefined,
        vehicleId: row.vehicle_id ? String(row.vehicle_id) : undefined,
        customerName: String(row.customer_name),
        customerPhone: String(row.customer_phone),
        message: String(row.message),
        source: String(row.source),
        status: String(row.status),
        createdAt: String(row.created_at),
      })),
    });
  });

  // PATCH /api/v1/inquiries/:referenceId/status — Admin update inquiry status
  router.patch('/:referenceId/status', requireAuth, requireAdmin, (req, res, next) => {
    const parsed = updateInquiryStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new HttpError(400, 'VALIDATION_ERROR', 'حالة الاستفسار غير صالحة.', parsed.error.issues));
      return;
    }

    const refId = String(req.params.referenceId);
    const result = db
      .prepare('UPDATE inquiries SET status = ? WHERE reference_id = ?')
      .run(parsed.data.status, refId);

    if (result.changes === 0) {
      next(new HttpError(404, 'INQUIRY_NOT_FOUND', 'الاستفسار المطلوب غير موجود.'));
      return;
    }

    res.json({ ok: true, data: { referenceId: refId, status: parsed.data.status } });
  });

  return router;
}
