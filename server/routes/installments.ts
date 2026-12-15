import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import {
  calculateInstallmentOptions,
  FINANCING_PROGRAMS,
} from '../../src/utils/installmentCalculator';
import { HttpError } from '../app';
import { loadVehicleByIdOrSlug } from '../db';

const calculateSchema = z.object({
  vehicleId: z.string().optional(),
  variantId: z.string().optional(),
  vehiclePriceEGP: z.number().positive().optional(),
  condition: z.enum(['new', 'used']).optional(),
  year: z.number().int().min(2005).max(2030).optional(),
  downPaymentEGP: z.number().min(0),
  programId: z.enum(['standard', 'islamic', 'fast_track']).optional().default('standard'),
});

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

  return router;
}
