import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  isValidReferenceIdFormat,
  normalizeEgyptPhoneDigits,
} from '../../types/tracking';
import { submitAppointment } from '../appointmentService';
import { lookupTrackedRequestWithApi } from '../trackingService';

describe('trackingService & tracking helpers', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    window.localStorage.clear();
  });

  it('normalizes Egyptian phone formats and validates reference IDs', () => {
    expect(normalizeEgyptPhoneDigits('+20 127-387-2335')).toBe('1273872335');
    expect(normalizeEgyptPhoneDigits('01273872335')).toBe('1273872335');
    expect(isValidReferenceIdFormat('GB-INSP-123456')).toBe(true);
    expect(isValidReferenceIdFormat('gb-fin-998877')).toBe(true);
    expect(isValidReferenceIdFormat('INVALID-123')).toBe(false);
  });

  it('calls POST /api/v1/tracking/lookup when API is available', async () => {
    const spy = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          data: {
            kind: 'inquiry',
            referenceId: 'GB-INQ-112233',
            status: 'contacted',
            customerName: 'سارة علي',
            createdAt: '2026-12-30T10:00:00.000Z',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    globalThis.fetch = spy as unknown as typeof fetch;

    const record = await lookupTrackedRequestWithApi({
      referenceId: 'gb-inq-112233',
      phone: '01273872335',
    });
    expect(String(spy.mock.calls[0][0])).toContain('/tracking/lookup');
    expect(record.referenceId).toBe('GB-INQ-112233');
    expect(record.status).toBe('contacted');
  });

  it('falls back to locally saved appointments when offline', async () => {
    const localApt = submitAppointment({
      purpose: 'inspection',
      vehicleId: 'veh-1',
      vehicleTitle: 'Mercedes C180 2025',
      vehiclePriceDisplay: '2,500,000 ج.م',
      branchId: 'ismailia',
      branchNameAr: 'فرع الإسماعيلية',
      preferredDate: '2026-12-31',
      preferredTime: '01:00 م – 04:00 م',
      customerName: 'عمر خالد',
      customerPhone: '01098765432',
    });

    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('offline')) as unknown as typeof fetch;
    const found = await lookupTrackedRequestWithApi({
      referenceId: localApt.referenceId,
      phone: '+201098765432',
    });
    expect(found.isLocalOnly).toBe(true);
    expect(found.referenceId).toBe(localApt.referenceId);
  });
});
