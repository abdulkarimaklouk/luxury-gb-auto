import { afterEach, describe, expect, it, vi } from 'vitest';
import {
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
});
