import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  calculateInstallmentWithApi,
  fetchInstallmentProgramsWithApi,
  fetchMyInstallmentQuotesWithApi,
  submitInstallmentQuoteWithApi,
} from '../installmentService';

describe('installmentService', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    window.localStorage.clear();
  });

  it('submits installment quote to API and persists returned record', async () => {
    const serverQuote = {
      id: 'qt_1',
      referenceId: 'GB-FIN-202501',
      vehicleId: 'chery-tiggo-8-pro-2026',
      vehicleTitle: 'Chery Tiggo 8 Pro 2026',
      vehiclePriceEGP: 1600000,
      downPaymentEGP: 400000,
      downPaymentPercent: 25,
      months: 60,
      monthlyInstallmentEGP: 35000,
      programId: 'standard',
      customerName: 'أحمد علي',
      customerPhone: '01273872335',
      status: 'new',
      createdAt: '2026-12-22T12:00:00.000Z',
    };

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, data: serverQuote }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      })
    ) as unknown as typeof fetch;

    const saved = await submitInstallmentQuoteWithApi({
      vehicleId: 'chery-tiggo-8-pro-2026',
      downPaymentEGP: 400000,
      months: 60,
      programId: 'standard',
      customerName: 'أحمد علي',
      customerPhone: '01273872335',
    });

    expect(saved.referenceId).toBe('GB-FIN-202501');
    expect(saved.status).toBe('new');
  });

  it('falls back to local quote when API is unreachable', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch')) as unknown as typeof fetch;

    const saved = await submitInstallmentQuoteWithApi(
      {
        vehicleId: 'veh-1',
        downPaymentEGP: 500000,
        months: 48,
        programId: 'islamic',
        customerName: 'محمد حسن',
        customerPhone: '01012345678',
      },
      {
        vehicleTitle: 'Mercedes C180 2025',
        vehiclePriceEGP: 2500000,
        downPaymentPercent: 20,
        monthlyInstallmentEGP: 62000,
      }
    );

    expect(saved.isLocalOnly).toBe(true);
    expect(saved.referenceId).toMatch(/^GB-FIN-\d{6}$/);

    const myQuotes = await fetchMyInstallmentQuotesWithApi();
    expect(myQuotes.length).toBeGreaterThanOrEqual(1);
    expect(myQuotes[0].referenceId).toBe(saved.referenceId);
  });

  it('fetches live financing programs and calls server-side calculation endpoint', async () => {
    const programsSpy = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ ok: true, data: [{ id: 'standard', nameAr: 'تمويل بنكي قياسي' }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    globalThis.fetch = programsSpy as unknown as typeof fetch;

    const programs = await fetchInstallmentProgramsWithApi();
    expect(String(programsSpy.mock.calls[0][0])).toContain('/installments/programs');
    expect(programs?.[0].id).toBe('standard');

    const calcSpy = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ ok: true, data: { vehiclePriceEGP: 2000000, plans: [] } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    globalThis.fetch = calcSpy as unknown as typeof fetch;

    const calc = await calculateInstallmentWithApi({
      vehicleId: 'veh-1',
      downPaymentEGP: 500000,
      programId: 'standard',
    });
    expect(String(calcSpy.mock.calls[0][0])).toContain('/installments/calculate');
    expect(calcSpy.mock.calls[0][1]?.method).toBe('POST');
    expect(calc?.vehiclePriceEGP).toBe(2000000);
  });
});
