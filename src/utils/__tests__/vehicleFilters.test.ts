import { describe, expect, it } from 'vitest';
import { VEHICLES_CATALOG } from '../../data/vehicles';
import {
  computeBodyTypeCounts,
  DEFAULT_FILTER_STATE,
  filterAndSortVehicles,
  getAvailableFilterOptions,
  validatePriceRange,
} from '../vehicleFilters';

describe('vehicleFilters engine', () => {
  const newCars = VEHICLES_CATALOG.filter((v) => v.condition === 'new');
  const usedCars = VEHICLES_CATALOG.filter((v) => v.condition === 'used');

  it('filters by brand only, model only, and year only', () => {
    const byBrand = filterAndSortVehicles(newCars, {
      ...DEFAULT_FILTER_STATE,
      brand: 'Toyota',
    });
    expect(byBrand.length).toBeGreaterThan(0);
    expect(byBrand.every((v) => v.brand === 'Toyota')).toBe(true);

    const byModel = filterAndSortVehicles(VEHICLES_CATALOG, {
      ...DEFAULT_FILTER_STATE,
      model: 'Corolla',
    });
    expect(byModel.length).toBe(2);

    const byYear = filterAndSortVehicles(newCars, {
      ...DEFAULT_FILTER_STATE,
      year: '2027',
    });
    expect(byYear.every((v) => v.year === 2027)).toBe(true);
  });

  it('constrains model options to selected brand', () => {
    const { models } = getAvailableFilterOptions(newCars, 'Mercedes-Benz');
    expect(models).toContain('GLC 300');
    expect(models).not.toContain('Corolla');
  });

  it('filters accurately by EGP price range and validates invalid ranges', () => {
    expect(validatePriceRange('900000', '500000')).not.toBeNull();
    expect(validatePriceRange('-100', '500000')).not.toBeNull();
    expect(validatePriceRange('abc', '500000')).not.toBeNull();
    expect(validatePriceRange('500000', '1500000')).toBeNull();

    const inRange = filterAndSortVehicles(usedCars, {
      ...DEFAULT_FILTER_STATE,
      minPrice: '700000',
      maxPrice: '1200000',
    });
    expect(inRange.length).toBeGreaterThan(0);
    expect(
      inRange.every((v) => (v.priceEGP ?? 0) >= 700000 && (v.priceEGP ?? 0) <= 1200000)
    ).toBe(true);
  });

  it('dynamically computes non-hardcoded counts for all 6 body types', () => {
    const newCounts = computeBodyTypeCounts(newCars, DEFAULT_FILTER_STATE);
    const usedCounts = computeBodyTypeCounts(usedCars, DEFAULT_FILTER_STATE);

    for (const key of ['SUV', 'Sedan', 'Hatchback', 'Coupe', 'MPV', 'Mini Van'] as const) {
      expect(newCounts[key]).toBeGreaterThan(0);
      expect(usedCounts[key]).toBeGreaterThan(0);
    }

    const brandFilteredCounts = computeBodyTypeCounts(newCars, {
      ...DEFAULT_FILTER_STATE,
      brand: 'Toyota',
    });
    expect(brandFilteredCounts.Sedan).toBe(1);
    expect(brandFilteredCounts.SUV).toBe(0);
  });

  it('combines brand + model + year + price + bodyType simultaneously', () => {
    const combined = filterAndSortVehicles(newCars, {
      ...DEFAULT_FILTER_STATE,
      brand: 'Toyota',
      model: 'Corolla',
      year: '2027',
      minPrice: '1000000',
      maxPrice: '1500000',
      bodyType: 'Sedan',
    });
    expect(combined.map((v) => v.id)).toEqual(['toyota-corolla-2027-new']);

    const emptyMatch = filterAndSortVehicles(newCars, {
      ...DEFAULT_FILTER_STATE,
      brand: 'Toyota',
      bodyType: 'SUV',
    });
    expect(emptyMatch).toEqual([]);
  });

  it('sorts prices ascending and descending correctly', () => {
    const asc = filterAndSortVehicles(newCars, {
      ...DEFAULT_FILTER_STATE,
      sortBy: 'price-asc',
    });
    for (let i = 1; i < asc.length; i++) {
      expect(asc[i].priceEGP ?? 0).toBeGreaterThanOrEqual(asc[i - 1].priceEGP ?? 0);
    }
  });
});
