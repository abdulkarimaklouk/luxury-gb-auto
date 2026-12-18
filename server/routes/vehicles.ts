import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import type { BodyType, VehicleCondition, VehicleRecord } from '../../src/types/vehicle';
import {
  buildVehicleInstallmentFaqs,
  calculateInstallmentOptions,
  getMinDownPaymentPercent,
} from '../../src/utils/installmentCalculator';
import {
  computeBodyTypeCounts,
  DEFAULT_FILTER_STATE,
  filterAndSortVehicles,
  getAvailableFilterOptions,
  type SortOption,
  type VehicleFilterState,
} from '../../src/utils/vehicleFilters';
import { HttpError } from '../app';
import { insertVehicleRecord, loadAllVehicles, loadVehicleByIdOrSlug } from '../db';
import { requireAdmin, requireAuth } from '../middleware/auth';

const createVehicleSchema = z.object({
  id: z.string().min(3).max(80).optional(),
  slug: z.string().min(3).max(100).optional(),
  condition: z.enum(['new', 'used']),
  brand: z.string().min(2),
  brandAr: z.string().min(2),
  model: z.string().min(1),
  modelAr: z.string().min(1),
  year: z.number().int().min(2000).max(2030),
  trim: z.string().optional(),
  priceEGP: z.number().positive(),
  bodyType: z.enum(['SUV', 'Sedan', 'Hatchback', 'Coupe', 'MPV', 'Mini Van']),
  mileageKm: z.number().min(0).optional().default(0),
  engineCapacity: z.string().optional(),
  transmission: z.string().optional(),
  fuelType: z.string().optional().default('بنزين'),
  exteriorColor: z.string().optional(),
  exteriorColorHex: z.string().optional(),
  warranty: z.string().optional(),
  availability: z.enum(['available', 'reserved', 'inquiry']).optional().default('available'),
  featured: z.boolean().optional().default(false),
  images: z
    .array(z.object({ src: z.string().min(1), alt: z.string().min(1), isDemoAsset: z.boolean().optional() }))
    .min(1),
  specs: z.array(z.object({ labelAr: z.string(), valueAr: z.string() })).optional().default([]),
});

const updateVehicleSchema = z.object({
  priceEGP: z.number().positive().optional(),
  availability: z.enum(['available', 'reserved', 'inquiry']).optional(),
  featured: z.boolean().optional(),
  warranty: z.string().optional(),
  trim: z.string().optional(),
  showroomOfferNoteAr: z.string().optional(),
});

const createVariantSchema = z.object({
  id: z.string().min(2).max(80).optional(),
  nameAr: z.string().trim().min(2),
  nameEn: z.string().trim().min(2),
  officialPriceEGP: z.number().positive(),
  marketPriceEGP: z.number().positive().optional(),
  transmission: z.string().optional(),
  engine: z.string().optional(),
  highlightsAr: z.array(z.string()).optional().default([]),
});

const updateVariantSchema = z.object({
  nameAr: z.string().trim().min(2).optional(),
  nameEn: z.string().trim().min(2).optional(),
  officialPriceEGP: z.number().positive().optional(),
  marketPriceEGP: z.number().positive().optional(),
  transmission: z.string().optional(),
  engine: z.string().optional(),
  highlightsAr: z.array(z.string()).optional(),
});

const createPriceHistorySchema = z.object({
  variantNameAr: z.string().trim().min(2),
  previousPriceEGP: z.number().positive(),
  newPriceEGP: z.number().positive(),
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

function syncParentPriceRange(db: DatabaseSync, vehicleId: string): void {
  const row = db
    .prepare(
      'SELECT MIN(official_price_egp) as minP, MAX(official_price_egp) as maxP FROM vehicle_variants WHERE vehicle_id = ? AND official_price_egp IS NOT NULL'
    )
    .get(vehicleId) as { minP: number | null; maxP: number | null } | undefined;

  if (row && row.minP !== null && row.maxP !== null) {
    db.prepare(
      'UPDATE vehicles SET price_egp = ?, official_price_min = ?, official_price_max = ?, updated_at = ? WHERE id = ?'
    ).run(row.minP, row.minP, row.maxP, new Date().toISOString(), vehicleId);
  }
}

export function createVehiclesRouter(db: DatabaseSync): Router {
  const router = Router();

  // GET /api/v1/vehicles — Unified search, filtering, sorting & dynamic body-type counts
  router.get('/', (req, res) => {
    const allVehicles = loadAllVehicles(db);

    const conditionParam = typeof req.query.condition === 'string' ? req.query.condition : '';
    const basePool =
      conditionParam === 'new' || conditionParam === 'used'
        ? allVehicles.filter((v) => v.condition === (conditionParam as VehicleCondition))
        : allVehicles;

    const filterState: VehicleFilterState = {
      ...DEFAULT_FILTER_STATE,
      brand: typeof req.query.brand === 'string' ? req.query.brand : '',
      model: typeof req.query.model === 'string' ? req.query.model : '',
      year: typeof req.query.year === 'string' ? req.query.year : '',
      minPrice: typeof req.query.minPrice === 'string' ? req.query.minPrice : '',
      maxPrice: typeof req.query.maxPrice === 'string' ? req.query.maxPrice : '',
      bodyType:
        typeof req.query.bodyType === 'string' &&
        req.query.bodyType &&
        req.query.bodyType !== 'all'
          ? (req.query.bodyType as BodyType)
          : '',
      maxMileage: typeof req.query.maxMileage === 'string' ? req.query.maxMileage : '',
      sortBy:
        typeof req.query.sortBy === 'string' &&
        ['featured', 'newest', 'price-asc', 'price-desc', 'mileage-asc'].includes(req.query.sortBy)
          ? (req.query.sortBy as SortOption)
          : 'featured',
    };

    let items = filterAndSortVehicles(basePool, filterState);

    if (req.query.featured === 'true') {
      items = items.filter((v) => v.featured);
    }
    if (req.query.bestSeller === 'true') {
      items = items.filter((v) => v.bestSellerDemo);
    }

    const bodyTypeCounts = computeBodyTypeCounts(basePool, filterState);
    const filterOptions = getAvailableFilterOptions(basePool, filterState.brand);

    res.json({
      ok: true,
      data: {
        items,
        total: items.length,
        bodyTypeCounts,
        filterOptions,
      },
    });
  });

  // GET /api/v1/vehicles/:idOrSlug/faqs — Dynamic installment FAQ tailored to this vehicle
  router.get('/:idOrSlug/faqs', (req, res, next) => {
    const vehicle = loadVehicleByIdOrSlug(db, String(req.params.idOrSlug));
    if (!vehicle) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }

    const variantId = typeof req.query.variantId === 'string' ? req.query.variantId : '';
    const variant = variantId
      ? vehicle.variants?.find((v) => v.id === variantId) ?? null
      : vehicle.variants?.[0] ?? null;

    res.json({
      ok: true,
      data: {
        vehicleId: vehicle.id,
        variantId: variant?.id ?? null,
        items: buildVehicleInstallmentFaqs(vehicle, variant),
      },
    });
  });

  // GET /api/v1/vehicles/:idOrSlug/similar — Up to 4 similar vehicles from live SQLite catalog
  router.get('/:idOrSlug/similar', (req, res, next) => {
    const vehicle = loadVehicleByIdOrSlug(db, String(req.params.idOrSlug));
    if (!vehicle) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }

    const basePrice = vehicle.priceEGP ?? 1000000;
    const candidates = loadAllVehicles(db)
      .filter((v) => v.id !== vehicle.id)
      .map((candidate) => {
        let score = 0;
        if (candidate.condition === vehicle.condition) score += 3;
        if (candidate.bodyType === vehicle.bodyType) score += 4;
        if (candidate.brand === vehicle.brand) score += 2;
        const priceDiffRatio = Math.abs((candidate.priceEGP ?? basePrice) - basePrice) / Math.max(1, basePrice);
        if (priceDiffRatio <= 0.35) score += 2;
        return { candidate, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((entry) => entry.candidate);

    res.json({
      ok: true,
      data: candidates,
    });
  });

  // GET /api/v1/vehicles/:idOrSlug — Single vehicle with variants & price history
  router.get('/:idOrSlug', (req, res, next) => {
    const vehicle = loadVehicleByIdOrSlug(db, String(req.params.idOrSlug));
    if (!vehicle) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }

    res.json({
      ok: true,
      data: vehicle,
    });
  });

  // POST /api/v1/vehicles — Admin create vehicle
  router.post('/', requireAuth, requireAdmin, (req, res, next) => {
    const parsed = createVehicleSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          'بيانات السيارة غير مكتملة أو غير صالحة.',
          parsed.error.issues
        )
      );
      return;
    }

    const data = parsed.data;
    const baseSlug = `${data.brand}-${data.model}-${data.year}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const id = data.id ?? `${baseSlug}-${Date.now().toString(36)}`;
    const slug = data.slug ?? id;

    const record: VehicleRecord = {
      id,
      slug,
      condition: data.condition,
      brand: data.brand,
      brandAr: data.brandAr,
      model: data.model,
      modelAr: data.modelAr,
      year: data.year,
      trim: data.trim,
      priceEGP: data.priceEGP,
      officialPriceRangeEGP: [data.priceEGP, data.priceEGP],
      marketPriceEGP: data.priceEGP,
      marketPriceRangeEGP: [data.priceEGP, data.priceEGP],
      bodyType: data.bodyType,
      mileageKm: data.mileageKm,
      engineCapacity: data.engineCapacity,
      transmission: data.transmission,
      fuelType: data.fuelType,
      exteriorColor: data.exteriorColor,
      exteriorColorHex: data.exteriorColorHex,
      warranty: data.warranty,
      availability: data.availability,
      featured: data.featured,
      bestSellerDemo: false,
      isRealDealershipShowcase: true,
      images: data.images,
      specs: data.specs,
    };

    insertVehicleRecord(db, record);
    res.status(201).json({ ok: true, data: loadVehicleByIdOrSlug(db, id) });
  });

  // PATCH /api/v1/vehicles/:id — Admin update vehicle (auto-records price history on price change)
  router.patch('/:id', requireAuth, requireAdmin, (req, res, next) => {
    const existing = loadVehicleByIdOrSlug(db, String(req.params.id));
    if (!existing) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }

    const parsed = updateVehicleSchema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(400, 'VALIDATION_ERROR', 'بيانات التحديث غير صالحة.', parsed.error.issues)
      );
      return;
    }

    const updates = parsed.data;
    const now = new Date().toISOString();
    const nextPrice = updates.priceEGP ?? existing.priceEGP ?? null;

    db.prepare(`
      UPDATE vehicles
      SET price_egp = ?, availability = ?, featured = ?, warranty = ?, trim = ?, showroom_offer_note_ar = ?, updated_at = ?
      WHERE id = ?
    `).run(
      nextPrice,
      updates.availability ?? existing.availability,
      updates.featured !== undefined ? (updates.featured ? 1 : 0) : existing.featured ? 1 : 0,
      updates.warranty ?? existing.warranty ?? null,
      updates.trim ?? existing.trim ?? null,
      updates.showroomOfferNoteAr ?? existing.showroomOfferNoteAr ?? null,
      now,
      existing.id
    );

    if (
      updates.priceEGP !== undefined &&
      existing.priceEGP !== null &&
      existing.priceEGP !== undefined &&
      updates.priceEGP !== existing.priceEGP
    ) {
      db.prepare(`
        INSERT INTO vehicle_price_history (
          id, vehicle_id, variant_name_ar, previous_price_egp,
          new_price_egp, change_amount_egp, date_iso, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `${existing.id}-ph-${Date.now()}`,
        existing.id,
        `${existing.brandAr} ${existing.modelAr} ${existing.year}`,
        existing.priceEGP,
        updates.priceEGP,
        updates.priceEGP - existing.priceEGP,
        now.slice(0, 10),
        now
      );
    }

    res.json({ ok: true, data: loadVehicleByIdOrSlug(db, existing.id) });
  });

  // DELETE /api/v1/vehicles/:id — Admin delete vehicle
  router.delete('/:id', requireAuth, requireAdmin, (req, res, next) => {
    const id = String(req.params.id);
    const result = db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
    if (result.changes === 0) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }
    res.json({ ok: true, data: { deletedId: id } });
  });

  // POST /api/v1/vehicles/:id/variants — Admin add variant/trim with auto installment math
  router.post('/:id/variants', requireAuth, requireAdmin, (req, res, next) => {
    const vehicle = loadVehicleByIdOrSlug(db, String(req.params.id));
    if (!vehicle) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }

    const parsed = createVariantSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new HttpError(400, 'VALIDATION_ERROR', 'بيانات الفئة غير صالحة.', parsed.error.issues));
      return;
    }

    const v = parsed.data;
    const minDownPct = getMinDownPaymentPercent(vehicle.condition, 'standard');
    const downPaymentEGP = Math.round((v.officialPriceEGP * minDownPct) / 100);
    const calc = calculateInstallmentOptions({
      vehiclePriceEGP: v.officialPriceEGP,
      condition: vehicle.condition,
      year: vehicle.year,
      requestedDownPaymentEGP: downPaymentEGP,
    });
    const lowestInstallmentEGP = calc.plans[calc.plans.length - 1]?.monthlyInstallmentEGP ?? 0;
    const variantId = v.id ?? `${vehicle.id}-var-${Date.now().toString(36)}`;
    const sortOrder = (vehicle.variants?.length ?? 0) + 1;

    db.prepare(`
      INSERT INTO vehicle_variants (
        id, vehicle_id, name_ar, name_en, official_price_egp, market_price_egp,
        down_payment_egp, lowest_installment_egp, transmission, engine, highlights_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      variantId,
      vehicle.id,
      v.nameAr,
      v.nameEn,
      v.officialPriceEGP,
      v.marketPriceEGP ?? v.officialPriceEGP,
      downPaymentEGP,
      lowestInstallmentEGP,
      v.transmission ?? vehicle.transmission ?? null,
      v.engine ?? vehicle.engineCapacity ?? null,
      JSON.stringify(v.highlightsAr),
      sortOrder
    );

    syncParentPriceRange(db, vehicle.id);
    res.status(201).json({ ok: true, data: loadVehicleByIdOrSlug(db, vehicle.id) });
  });

  // PATCH /api/v1/vehicles/:id/variants/:variantId — Admin update trim (auto-logs price history)
  router.patch('/:id/variants/:variantId', requireAuth, requireAdmin, (req, res, next) => {
    const vehicle = loadVehicleByIdOrSlug(db, String(req.params.id));
    if (!vehicle) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }

    const existingVariant = vehicle.variants?.find((v) => v.id === String(req.params.variantId));
    if (!existingVariant) {
      next(new HttpError(404, 'VARIANT_NOT_FOUND', 'الفئة المطلوبة غير موجودة.'));
      return;
    }

    const parsed = updateVariantSchema.safeParse(req.body);
    if (!parsed.success) {
      next(new HttpError(400, 'VALIDATION_ERROR', 'بيانات تحديث الفئة غير صالحة.', parsed.error.issues));
      return;
    }

    const u = parsed.data;
    const nextPrice = u.officialPriceEGP ?? existingVariant.officialPriceEGP ?? vehicle.priceEGP ?? 1000000;
    const minDownPct = getMinDownPaymentPercent(vehicle.condition, 'standard');
    const nextDownEGP = Math.round((nextPrice * minDownPct) / 100);
    const calc = calculateInstallmentOptions({
      vehiclePriceEGP: nextPrice,
      condition: vehicle.condition,
      year: vehicle.year,
      requestedDownPaymentEGP: nextDownEGP,
    });
    const nextLowest = calc.plans[calc.plans.length - 1]?.monthlyInstallmentEGP ?? existingVariant.lowestInstallmentEGP ?? 0;

    db.prepare(`
      UPDATE vehicle_variants
      SET name_ar = ?, name_en = ?, official_price_egp = ?, market_price_egp = ?,
          down_payment_egp = ?, lowest_installment_egp = ?, transmission = ?, engine = ?, highlights_json = ?
      WHERE id = ? AND vehicle_id = ?
    `).run(
      u.nameAr ?? existingVariant.nameAr,
      u.nameEn ?? existingVariant.nameEn,
      nextPrice,
      u.marketPriceEGP ?? existingVariant.marketPriceEGP ?? nextPrice,
      nextDownEGP,
      nextLowest,
      u.transmission ?? existingVariant.transmission ?? null,
      u.engine ?? existingVariant.engine ?? null,
      JSON.stringify(u.highlightsAr ?? existingVariant.highlightsAr ?? []),
      existingVariant.id,
      vehicle.id
    );

    if (
      u.officialPriceEGP !== undefined &&
      existingVariant.officialPriceEGP &&
      u.officialPriceEGP !== existingVariant.officialPriceEGP
    ) {
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO vehicle_price_history (
          id, vehicle_id, variant_name_ar, previous_price_egp,
          new_price_egp, change_amount_egp, date_iso, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `${vehicle.id}-vph-${Date.now()}`,
        vehicle.id,
        `${vehicle.brandAr} ${vehicle.modelAr} ${vehicle.year} — ${u.nameAr ?? existingVariant.nameAr}`,
        existingVariant.officialPriceEGP,
        u.officialPriceEGP,
        u.officialPriceEGP - existingVariant.officialPriceEGP,
        now.slice(0, 10),
        now
      );
    }

    syncParentPriceRange(db, vehicle.id);
    res.json({ ok: true, data: loadVehicleByIdOrSlug(db, vehicle.id) });
  });

  // DELETE /api/v1/vehicles/:id/variants/:variantId — Admin remove trim
  router.delete('/:id/variants/:variantId', requireAuth, requireAdmin, (req, res, next) => {
    const vehicleId = String(req.params.id);
    const variantId = String(req.params.variantId);
    const result = db
      .prepare('DELETE FROM vehicle_variants WHERE id = ? AND vehicle_id = ?')
      .run(variantId, vehicleId);

    if (result.changes === 0) {
      next(new HttpError(404, 'VARIANT_NOT_FOUND', 'الفئة المطلوبة غير موجودة.'));
      return;
    }

    syncParentPriceRange(db, vehicleId);
    res.json({ ok: true, data: { deletedVariantId: variantId } });
  });

  // POST /api/v1/vehicles/:id/price-history — Admin manually record price change
  router.post('/:id/price-history', requireAuth, requireAdmin, (req, res, next) => {
    const vehicle = loadVehicleByIdOrSlug(db, String(req.params.id));
    if (!vehicle) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }

    const parsed = createPriceHistorySchema.safeParse(req.body);
    if (!parsed.success) {
      next(new HttpError(400, 'VALIDATION_ERROR', 'بيانات تغير السعر غير صالحة.', parsed.error.issues));
      return;
    }

    const now = new Date().toISOString();
    const { variantNameAr, previousPriceEGP, newPriceEGP, dateIso } = parsed.data;
    const id = `${vehicle.id}-ph-${Date.now()}`;
    const changeAmountEGP = newPriceEGP - previousPriceEGP;

    db.prepare(`
      INSERT INTO vehicle_price_history (
        id, vehicle_id, variant_name_ar, previous_price_egp,
        new_price_egp, change_amount_egp, date_iso, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      vehicle.id,
      variantNameAr,
      previousPriceEGP,
      newPriceEGP,
      changeAmountEGP,
      dateIso ?? now.slice(0, 10),
      now
    );

    res.status(201).json({
      ok: true,
      data: {
        id,
        variantNameAr,
        previousPriceEGP,
        newPriceEGP,
        changeAmountEGP,
        dateIso: dateIso ?? now.slice(0, 10),
      },
    });
  });

  return router;
}
