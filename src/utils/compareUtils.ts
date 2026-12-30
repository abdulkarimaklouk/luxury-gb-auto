import type { VehicleRecord } from '../types/vehicle';
import { BODY_TYPE_LABELS_AR, formatMileage, formatPriceEGP } from './formatters';
import { getVehicleQuickInstallmentSummary } from './installmentCalculator';

export const MAX_COMPARE_VEHICLES = 3;

export interface CompareRow {
  key: string;
  label: string;
  values: string[];
  hasDifference: boolean;
  bestIndex?: number | null;
}

export interface BestCompareHighlights {
  lowestPriceId: string | null;
  lowestMonthlyId: string | null;
  lowestMileageId: string | null;
}

const AVAILABILITY_AR: Record<VehicleRecord['availability'], string> = {
  available: 'متاحة للاستفسار والمعاينة',
  reserved: 'محجوزة مبدئياً',
  inquiry: 'التوافر بالتنسيق المسبق',
};

export function parseCompareIdsParam(raw: string | null): string[] {
  if (!raw) return [];
  const unique: string[] = [];
  for (const part of raw.split(',')) {
    const id = part.trim();
    if (id && !unique.includes(id)) {
      unique.push(id);
      if (unique.length >= MAX_COMPARE_VEHICLES) break;
    }
  }
  return unique;
}

export function buildCompareUrlPath(ids: string[]): string {
  const clean = Array.from(new Set(ids.map((id) => id.trim()).filter(Boolean))).slice(
    0,
    MAX_COMPARE_VEHICLES
  );
  if (clean.length === 0) return '/compare';
  return `/compare?ids=${clean.map((id) => encodeURIComponent(id)).join(',')}`;
}

export function getEffectiveVehiclePrice(vehicle: VehicleRecord): number | null {
  return (
    vehicle.priceEGP ??
    vehicle.variants?.[0]?.officialPriceEGP ??
    vehicle.officialPriceRangeEGP?.[0] ??
    null
  );
}

function findUniqueMinIndex(values: Array<number | null>): number | null {
  const valid = values
    .map((val, idx) => ({ val, idx }))
    .filter((entry): entry is { val: number; idx: number } => entry.val !== null && entry.val > 0);
  if (valid.length < 2) return null;
  const minVal = Math.min(...valid.map((v) => v.val));
  const maxVal = Math.max(...valid.map((v) => v.val));
  if (minVal === maxVal) return null;
  return valid.find((v) => v.val === minVal)?.idx ?? null;
}

export function getBestCompareHighlights(vehicles: VehicleRecord[]): BestCompareHighlights {
  if (vehicles.length < 2) {
    return { lowestPriceId: null, lowestMonthlyId: null, lowestMileageId: null };
  }

  const prices = vehicles.map(getEffectiveVehiclePrice);
  const monthlies = vehicles.map((v) => getVehicleQuickInstallmentSummary(v).lowestMonthlyEGP || null);
  const mileages = vehicles.map((v) =>
    v.condition === 'used' && typeof v.mileageKm === 'number' && v.mileageKm > 0
      ? v.mileageKm
      : null
  );

  const minPriceIdx = findUniqueMinIndex(prices);
  const minMonthlyIdx = findUniqueMinIndex(monthlies);
  const minMileageIdx = findUniqueMinIndex(mileages);

  return {
    lowestPriceId: minPriceIdx !== null ? vehicles[minPriceIdx].id : null,
    lowestMonthlyId: minMonthlyIdx !== null ? vehicles[minMonthlyIdx].id : null,
    lowestMileageId: minMileageIdx !== null ? vehicles[minMileageIdx].id : null,
  };
}

function makeRow(
  key: string,
  label: string,
  values: string[],
  bestIndex: number | null = null
): CompareRow {
  const normalized = values.map((v) => v.trim());
  const hasDifference = new Set(normalized).size > 1;
  return {
    key,
    label,
    values: normalized,
    hasDifference,
    bestIndex,
  };
}

export function buildComparisonRows(
  vehicles: VehicleRecord[],
  onlyDifferences = false
): CompareRow[] {
  if (vehicles.length === 0) return [];

  const prices = vehicles.map(getEffectiveVehiclePrice);
  const summaries = vehicles.map((v) => getVehicleQuickInstallmentSummary(v));

  const minPriceIdx = findUniqueMinIndex(prices);
  const minMonthlyIdx = findUniqueMinIndex(summaries.map((s) => s.lowestMonthlyEGP || null));

  const rows: CompareRow[] = [
    makeRow(
      'price',
      'السعر الاسترشادي',
      prices.map((p) => (p ? formatPriceEGP(p) : 'السعر عند الاستفسار')),
      minPriceIdx
    ),
    makeRow(
      'down-payment',
      'أقل مقدم استرشادي',
      summaries.map((s) => `${formatPriceEGP(s.minDownPaymentEGP)} (${s.minDownPaymentPercent}%)`)
    ),
    makeRow(
      'lowest-monthly',
      'أقل قسط شهري',
      summaries.map((s) => `${formatPriceEGP(s.lowestMonthlyEGP)} / شهر`),
      minMonthlyIdx
    ),
    makeRow(
      'condition',
      'الحالة',
      vehicles.map((v) => (v.condition === 'new' ? 'جديدة (زيرو)' : 'مستعملة'))
    ),
    makeRow(
      'availability',
      'التوافر',
      vehicles.map((v) => AVAILABILITY_AR[v.availability])
    ),
    makeRow(
      'year',
      'سنة الصنع',
      vehicles.map((v) => String(v.year))
    ),
    makeRow(
      'body-type',
      'نمط الهيكل',
      vehicles.map((v) => BODY_TYPE_LABELS_AR[v.bodyType])
    ),
    makeRow(
      'mileage',
      'العداد',
      vehicles.map((v) =>
        v.condition === 'new' ? '0 كم (زيرو)' : formatMileage(v.mileageKm)
      )
    ),
    makeRow(
      'engine',
      'سعة المحرك',
      vehicles.map((v) => v.variants?.[0]?.engine ?? v.engineCapacity ?? '—')
    ),
    makeRow(
      'transmission',
      'ناقل الحركة',
      vehicles.map((v) => v.variants?.[0]?.transmission ?? v.transmission ?? 'أوتوماتيك')
    ),
    makeRow(
      'fuel',
      'نوع الوقود',
      vehicles.map((v) => v.fuelType ?? 'بنزين')
    ),
    makeRow(
      'color',
      'اللون الخارجي',
      vehicles.map((v) => v.exteriorColor ?? '—')
    ),
    makeRow(
      'warranty',
      'الضمان',
      vehicles.map((v) => v.warranty ?? '—')
    ),
    makeRow(
      'variants',
      'عدد الفئات المتاحة',
      vehicles.map((v) =>
        v.variants && v.variants.length > 0 ? `${v.variants.length} فئات` : v.trim ?? 'فئة واحدة'
      )
    ),
  ];

  if (vehicles.some((v) => v.conditionSummaryAr)) {
    rows.push(
      makeRow(
        'condition-summary',
        'تقييم الحالة',
        vehicles.map((v) => v.conditionSummaryAr ?? '—')
      )
    );
  }

  if (vehicles.some((v) => v.serviceHistoryAr)) {
    rows.push(
      makeRow(
        'service-history',
        'سجل الصيانة',
        vehicles.map((v) => v.serviceHistoryAr ?? '—')
      )
    );
  }

  // Append unique dynamic specs across compared vehicles
  const dynamicLabels: string[] = [];
  for (const v of vehicles) {
    for (const s of v.specs) {
      if (s.labelAr && !dynamicLabels.includes(s.labelAr)) {
        dynamicLabels.push(s.labelAr);
      }
    }
  }

  for (const label of dynamicLabels) {
    rows.push(
      makeRow(
        `spec-${label}`,
        label,
        vehicles.map((v) => v.specs.find((s) => s.labelAr === label)?.valueAr ?? '—')
      )
    );
  }

  return onlyDifferences ? rows.filter((row) => row.hasDifference) : rows;
}
