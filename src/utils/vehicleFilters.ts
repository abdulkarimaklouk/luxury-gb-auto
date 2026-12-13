import { BODY_TYPES_META } from '../data/bodyTypes';
import type { BodyType, VehicleRecord } from '../types/vehicle';

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'mileage-asc';

export interface VehicleFilterState {
  brand: string;
  model: string;
  year: string;
  minPrice: string;
  maxPrice: string;
  bodyType: BodyType | '';
  maxMileage: string;
  sortBy: SortOption;
}

export const DEFAULT_FILTER_STATE: VehicleFilterState = {
  brand: '',
  model: '',
  year: '',
  minPrice: '',
  maxPrice: '',
  bodyType: '',
  maxMileage: '',
  sortBy: 'featured',
};

export function parseNumericInput(value: string): number | null {
  const trimmed = value.trim().replace(/,/g, '');
  if (!trimmed) return null;
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return NaN;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : NaN;
}

export function validatePriceRange(minPrice: string, maxPrice: string): string | null {
  const minVal = parseNumericInput(minPrice);
  const maxVal = parseNumericInput(maxPrice);

  if (Number.isNaN(minVal) || Number.isNaN(maxVal)) {
    return 'يُرجى إدخال أرقام صحيحة فقط في حقول السعر.';
  }
  if (minVal !== null && minVal < 0) {
    return 'الحد الأدنى للسعر لا يمكن أن يكون أقل من صفر.';
  }
  if (maxVal !== null && maxVal < 0) {
    return 'الحد الأقصى للسعر لا يمكن أن يكون أقل من صفر.';
  }
  if (minVal !== null && maxVal !== null && minVal > maxVal) {
    return 'الحد الأدنى للسعر يجب أن يكون أقل من أو يساوي الحد الأقصى.';
  }
  return null;
}

export function getEffectiveVehiclePrice(vehicle: VehicleRecord): number | null {
  if (typeof vehicle.priceEGP === 'number') return vehicle.priceEGP;
  if (vehicle.officialPriceRangeEGP) return vehicle.officialPriceRangeEGP[0];
  return null;
}

export function getAvailableFilterOptions(vehicles: VehicleRecord[], selectedBrand: string) {
  const brandSet = new Set<string>();
  const modelSet = new Set<string>();
  const yearSet = new Set<number>();

  for (const v of vehicles) {
    brandSet.add(v.brand);
    yearSet.add(v.year);
    if (!selectedBrand || v.brand === selectedBrand) {
      modelSet.add(v.model);
    }
  }

  return {
    brands: Array.from(brandSet).sort((a, b) => a.localeCompare(b)),
    models: Array.from(modelSet).sort((a, b) => a.localeCompare(b)),
    years: Array.from(yearSet).sort((a, b) => b - a),
  };
}

export function filterVehicles(
  vehicles: VehicleRecord[],
  filters: VehicleFilterState
): VehicleRecord[] {
  const priceError = validatePriceRange(filters.minPrice, filters.maxPrice);
  const minVal = priceError ? null : parseNumericInput(filters.minPrice);
  const maxVal = priceError ? null : parseNumericInput(filters.maxPrice);
  const maxMileageVal = parseNumericInput(filters.maxMileage);

  return vehicles.filter((vehicle) => {
    if (filters.brand && vehicle.brand !== filters.brand) return false;
    if (filters.model && vehicle.model !== filters.model) return false;
    if (filters.year && vehicle.year !== Number(filters.year)) return false;
    if (filters.bodyType && vehicle.bodyType !== filters.bodyType) return false;

    if (minVal !== null || maxVal !== null) {
      const price = getEffectiveVehiclePrice(vehicle);
      if (price === null) return false;
      if (minVal !== null && price < minVal) return false;
      if (maxVal !== null && price > maxVal) return false;
    }

    if (
      maxMileageVal !== null &&
      !Number.isNaN(maxMileageVal) &&
      typeof vehicle.mileageKm === 'number' &&
      vehicle.mileageKm > maxMileageVal
    ) {
      return false;
    }

    return true;
  });
}

export function sortVehicles(
  vehicles: VehicleRecord[],
  sortBy: SortOption
): VehicleRecord[] {
  const list = [...vehicles];
  list.sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return b.year - a.year;
      case 'price-asc': {
        const pa = getEffectiveVehiclePrice(a) ?? Number.MAX_SAFE_INTEGER;
        const pb = getEffectiveVehiclePrice(b) ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      }
      case 'price-desc': {
        const pa = getEffectiveVehiclePrice(a) ?? -1;
        const pb = getEffectiveVehiclePrice(b) ?? -1;
        return pb - pa;
      }
      case 'mileage-asc': {
        const ma = a.mileageKm ?? Number.MAX_SAFE_INTEGER;
        const mb = b.mileageKm ?? Number.MAX_SAFE_INTEGER;
        return ma - mb;
      }
      case 'featured':
      default: {
        const scoreA = (a.featured ? 2 : 0) + (a.isRealDealershipShowcase ? 1 : 0);
        const scoreB = (b.featured ? 2 : 0) + (b.isRealDealershipShowcase ? 1 : 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return b.year - a.year;
      }
    }
  });
  return list;
}

export function filterAndSortVehicles(
  vehicles: VehicleRecord[],
  filters: VehicleFilterState
): VehicleRecord[] {
  return sortVehicles(filterVehicles(vehicles, filters), filters.sortBy);
}

export function computeBodyTypeCounts(
  vehicles: VehicleRecord[],
  filters: VehicleFilterState
): Record<BodyType, number> {
  // Calculate count per body type dynamically honoring all active non-body-type filters
  const baseMatches = filterVehicles(vehicles, { ...filters, bodyType: '' });
  const counts = BODY_TYPES_META.reduce((acc, item) => {
    acc[item.type] = 0;
    return acc;
  }, {} as Record<BodyType, number>);

  for (const v of baseMatches) {
    counts[v.bodyType] = (counts[v.bodyType] ?? 0) + 1;
  }
  return counts;
}
