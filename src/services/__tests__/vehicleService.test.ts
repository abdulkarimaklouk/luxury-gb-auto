import { afterEach, describe, expect, it, vi } from 'vitest';
import { submitInquiryWithApi } from '../appointmentService';
import {
  fetchDealershipInfoFromApi,
  fetchVehicleFaqsFromApi,
  queryVehiclesFromApi,
} from '../vehicleService';

function mockJson(data: unknown, status = 200) {
  const spy = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ ok: true, data }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  );
  globalThis.fetch = spy as unknown as typeof fetch;
  return spy;
}

describe('vehicleService & vehicle inquiry API integrations', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('builds server-side query string for catalog filtering and facets', async () => {
    const spy = mockJson({
      items: [],
      total: 0,
      bodyTypeCounts: { all: 0, SUV: 0, Sedan: 0, Hatchback: 0, Coupe: 0, MPV: 0, 'Mini Van': 0 },
      filterOptions: { brands: ['Mercedes-Benz'], models: ['C180'], years: [2025] },
    });

    const res = await queryVehiclesFromApi({
      condition: 'used',
      brand: 'Mercedes-Benz',
      bodyType: 'Sedan',
      sortBy: 'price-asc',
      featured: true,
    });

    const [url] = spy.mock.calls[0];
    expect(String(url)).toContain('/vehicles?');
    expect(String(url)).toContain('condition=used');
    expect(String(url)).toContain('brand=Mercedes-Benz');
    expect(String(url)).toContain('bodyType=Sedan');
    expect(String(url)).toContain('sortBy=price-asc');
    expect(String(url)).toContain('featured=true');
    expect(res?.filterOptions.brands).toEqual(['Mercedes-Benz']);
  });

  it('fetches vehicle installment FAQs with optional variantId', async () => {
    const spy = mockJson({
      vehicleId: 'tiggo-8-pro',
      variantId: 'var-1',
      items: [{ id: 'faq-1', questionAr: 'سؤال', answerAr: 'إجابة' }],
    });

    const faqs = await fetchVehicleFaqsFromApi('tiggo-8-pro', 'var-1');
    expect(String(spy.mock.calls[0][0])).toContain('/vehicles/tiggo-8-pro/faqs?variantId=var-1');
    expect(faqs).toHaveLength(1);
  });

  it('fetches full dealership metadata and stats', async () => {
    const spy = mockJson({
      brandName: 'Luxury GB Auto',
      stats: { totalVehicles: 16, newCount: 10, usedCount: 6, availableCount: 14, brandsCount: 8 },
    });

    const info = await fetchDealershipInfoFromApi();
    expect(String(spy.mock.calls[0][0])).toMatch(/\/dealership$/);
    expect(info?.stats.totalVehicles).toBe(16);
  });

  it('submits vehicle-linked inquiry with vehicle_inquiry source', async () => {
    const spy = mockJson({ referenceId: 'GB-INQ-555123' }, 201);

    const res = await submitInquiryWithApi({
      customerName: 'أحمد محمود',
      customerPhone: '01273872335',
      message: 'هل السيارة متاحة للمعاينة غداً؟',
      vehicleId: 'mercedes-c180-2025',
      source: 'vehicle_inquiry',
    });

    expect(res.referenceId).toBe('GB-INQ-555123');
    expect(res.persistedOnServer).toBe(true);
    const body = JSON.parse(String(spy.mock.calls[0][1]?.body));
    expect(body.vehicleId).toBe('mercedes-c180-2025');
    expect(body.source).toBe('vehicle_inquiry');
  });
});
