import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  addAdminPriceHistory,
  createAdminVariant,
  deleteAdminVariant,
  deleteAdminVehicle,
  fetchAdminAppointments,
  fetchAdminInquiries,
  fetchAdminQuotes,
  fetchSystemHealth,
  updateAdminInquiryStatus,
  updateAdminQuoteStatus,
  updateAdminVehicle,
} from '../adminService';

function mockJsonFetch(data: unknown, status = 200) {
  const spy = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ ok: true, data }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  );
  globalThis.fetch = spy as unknown as typeof fetch;
  return spy;
}

describe('adminService API endpoints', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('calls backend health check endpoint', async () => {
    const spy = mockJsonFetch({
      service: 'luxury-gb-auto-api',
      status: 'healthy',
      database: 'sqlite-connected',
      vehiclesCount: 16,
      uptimeSeconds: 42,
      timestamp: '2026-12-30T20:00:00.000Z',
    });

    const health = await fetchSystemHealth();
    expect(String(spy.mock.calls[0][0])).toMatch(/\/health$/);
    expect(health.status).toBe('healthy');
    expect(health.vehiclesCount).toBe(16);
  });

  it('builds filtered query string for admin appointments', async () => {
    const spy = mockJsonFetch([]);
    await fetchAdminAppointments({
      status: 'confirmed',
      purpose: 'contract',
      branchId: 'nasr-city',
    });

    expect(spy).toHaveBeenCalledTimes(1);
    const [url] = spy.mock.calls[0];
    expect(String(url)).toContain('/appointments?status=confirmed&purpose=contract&branchId=nasr-city');
  });

  it('calls inquiries list and status update endpoints', async () => {
    const listSpy = mockJsonFetch([]);
    await fetchAdminInquiries();
    expect(String(listSpy.mock.calls[0][0])).toMatch(/\/inquiries$/);

    const patchSpy = mockJsonFetch({ referenceId: 'GB-INQ-123456', status: 'contacted' });
    await updateAdminInquiryStatus('GB-INQ-123456', 'contacted');
    expect(String(patchSpy.mock.calls[0][0])).toContain('/inquiries/GB-INQ-123456/status');
    expect(patchSpy.mock.calls[0][1]?.method).toBe('PATCH');
  });

  it('calls installment quotes list and status update endpoints', async () => {
    const listSpy = mockJsonFetch([]);
    await fetchAdminQuotes();
    expect(String(listSpy.mock.calls[0][0])).toContain('/installments/quotes');

    const patchSpy = mockJsonFetch({ referenceId: 'GB-FIN-111111', status: 'approved' });
    await updateAdminQuoteStatus('GB-FIN-111111', 'approved');
    expect(String(patchSpy.mock.calls[0][0])).toContain('/installments/quotes/GB-FIN-111111/status');
    expect(patchSpy.mock.calls[0][1]?.method).toBe('PATCH');
  });

  it('calls vehicle update, delete, variant CRUD, and price-history endpoints', async () => {
    const patchVeh = mockJsonFetch({ id: 'veh-1' });
    await updateAdminVehicle('veh-1', { priceEGP: 2600000, featured: true });
    expect(String(patchVeh.mock.calls[0][0])).toContain('/vehicles/veh-1');
    expect(patchVeh.mock.calls[0][1]?.method).toBe('PATCH');

    const delVeh = mockJsonFetch({ deletedId: 'veh-1' });
    await deleteAdminVehicle('veh-1');
    expect(delVeh.mock.calls[0][1]?.method).toBe('DELETE');

    const addVar = mockJsonFetch({ id: 'veh-1', variants: [] });
    await createAdminVariant('veh-1', {
      nameAr: 'فئة أولى',
      nameEn: 'Base',
      officialPriceEGP: 1500000,
    });
    expect(String(addVar.mock.calls[0][0])).toContain('/vehicles/veh-1/variants');
    expect(addVar.mock.calls[0][1]?.method).toBe('POST');

    const delVar = mockJsonFetch({ deletedVariantId: 'var-1' });
    await deleteAdminVariant('veh-1', 'var-1');
    expect(String(delVar.mock.calls[0][0])).toContain('/vehicles/veh-1/variants/var-1');
    expect(delVar.mock.calls[0][1]?.method).toBe('DELETE');

    const addPh = mockJsonFetch({ id: 'ph-1' }, 201);
    await addAdminPriceHistory('veh-1', {
      variantNameAr: 'فئة أولى',
      previousPriceEGP: 1500000,
      newPriceEGP: 1550000,
    });
    expect(String(addPh.mock.calls[0][0])).toContain('/vehicles/veh-1/price-history');
    expect(addPh.mock.calls[0][1]?.method).toBe('POST');
  });
});
