import { describe, expect, it } from 'vitest';
import { VEHICLES_CATALOG } from '../../data/vehicles';
import {
  buildCompareUrlPath,
  buildComparisonRows,
  getBestCompareHighlights,
  parseCompareIdsParam,
} from '../compareUtils';

describe('compareUtils', () => {
  it('parses and deduplicates compare IDs from URL query param with max 3 limit', () => {
    expect(parseCompareIdsParam('a, b, a, c, d')).toEqual(['a', 'b', 'c']);
    expect(parseCompareIdsParam('')).toEqual([]);
    expect(parseCompareIdsParam(null)).toEqual([]);
  });

  it('builds clean shareable compare URLs', () => {
    expect(buildCompareUrlPath([])).toBe('/compare');
    expect(buildCompareUrlPath(['car-1', 'car-2', 'car-1'])).toBe('/compare?ids=car-1,car-2');
  });

  it('identifies lowest price and lowest monthly installment highlights across compared vehicles', () => {
    const sample = VEHICLES_CATALOG.filter((v) => typeof v.priceEGP === 'number').slice(0, 3);
    expect(sample.length).toBeGreaterThanOrEqual(2);

    const highlights = getBestCompareHighlights(sample);
    const cheapest = [...sample].sort((a, b) => (a.priceEGP ?? 0) - (b.priceEGP ?? 0))[0];
    expect(highlights.lowestPriceId).toBe(cheapest.id);
    expect(highlights.lowestMonthlyId).toBeTruthy();
  });

  it('filters rows accurately when onlyDifferences is enabled', () => {
    const twoVehicles = VEHICLES_CATALOG.slice(0, 2);
    const allRows = buildComparisonRows(twoVehicles, false);
    const diffRows = buildComparisonRows(twoVehicles, true);

    expect(allRows.length).toBeGreaterThan(diffRows.length);
    expect(diffRows.every((row) => row.hasDifference)).toBe(true);
  });
});
