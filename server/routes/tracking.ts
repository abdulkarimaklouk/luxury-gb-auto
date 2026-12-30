import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import { isValidReferenceIdFormat } from '../../src/types/tracking';
import { HttpError } from '../app';
import { lookupTrackedRequest } from './trackingLookup';

const EGYPT_PHONE_REGEX = /^(\+?20)?0?1[0125]\d{8}$/;

const trackingLookupSchema = z.object({
  referenceId: z
    .string()
    .trim()
    .refine(isValidReferenceIdFormat, {
      message: 'صيغة رقم المرجع غير صحيحة (مثال: GB-INSP-123456).',
    }),
  phone: z
    .string()
    .trim()
    .refine((val) => EGYPT_PHONE_REGEX.test(val.replace(/[\s\-()]/g, '')), {
      message: 'يُرجى إدخال رقم هاتف مصري صحيح.',
    }),
});

export function createTrackingRouter(db: DatabaseSync): Router {
  const router = Router();

  // POST /api/v1/tracking/lookup — Guest request tracking by referenceId + phone
  router.post('/lookup', (req, res, next) => {
    const parsed = trackingLookupSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          parsed.error.issues[0]?.message ?? 'بيانات التتبع غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const record = lookupTrackedRequest(db, parsed.data.referenceId, parsed.data.phone);
    if (!record) {
      next(
        new HttpError(
          404,
          'TRACKING_NOT_FOUND',
          'لم يتم العثور على طلب مطابق لرقم المرجع ورقم الهاتف المدخلين.'
        )
      );
      return;
    }

    res.json({ ok: true, data: record });
  });

  return router;
}
