import { describe, expect, it } from 'vitest';
import { DEALERSHIP_CONFIG } from '../../config/dealership';
import { VEHICLES_CATALOG } from '../../data/vehicles';
import {
  buildBookingSummaryMessage,
  buildVehicleInquiryMessage,
  buildVehicleWhatsAppUrl,
  buildWhatsAppUrl,
} from '../whatsapp';

describe('whatsapp integration utilities', () => {
  it('builds a valid wa.me URL with configured dealership number and encoded text', () => {
    const url = buildWhatsAppUrl('مرحباً Luxury GB Auto');
    expect(url.startsWith(`https://wa.me/${DEALERSHIP_CONFIG.whatsapp.number}?text=`)).toBe(true);
    const parsed = new URL(url);
    expect(parsed.searchParams.get('text')).toBe('مرحباً Luxury GB Auto');
  });

  it('sanitizes custom phone numbers cleanly', () => {
    const url = buildWhatsAppUrl('اختبار', '+20 127-387-2335');
    expect(url.startsWith('https://wa.me/201273872335?text=')).toBe(true);
  });

  it('includes vehicle details, selected variant, price, and reference ID', () => {
    const corolla = VEHICLES_CATALOG.find((v) => v.id === 'toyota-corolla-2027-new')!;
    const variant = corolla.variants![1];
    const message = buildVehicleInquiryMessage(corolla, variant);

    expect(message).toContain('Toyota Corolla 2027');
    expect(message).toContain(variant.nameAr);
    expect(message).toContain('1,475,000');
    expect(message).toContain('toyota-corolla-2027-new');

    const url = buildVehicleWhatsAppUrl(corolla, variant);
    expect(new URL(url).searchParams.get('text')).toBe(message);
  });

  it('handles vehicles without a set price gracefully', () => {
    const base = VEHICLES_CATALOG[0];
    const withoutPrice = { ...base, priceEGP: null, officialPriceRangeEGP: null };
    const message = buildVehicleInquiryMessage(withoutPrice);
    expect(message).toContain('السعر عند الاستفسار');
  });

  it('generates a complete WhatsApp booking summary message', () => {
    const msg = buildBookingSummaryMessage({
      purpose: 'inspection',
      vehicleId: 'mb-c180-amg-2025',
      vehicleTitle: 'Mercedes-Benz C180 2025',
      vehiclePriceDisplay: '3,650,000 ج.م',
      branchId: 'ismailia',
      branchNameAr: 'فرع الإسماعيلية',
      preferredDate: '2026-12-20',
      preferredTime: '01:00 م – 04:00 م',
      customerName: 'كريم محمد',
      customerPhone: '01273872335',
      referenceId: 'GB-INSP-123456',
      createdAt: '2026-12-13T10:00:00.000Z',
      status: 'pending_confirmation',
      isSimulated: true,
    });

    expect(msg).toContain('GB-INSP-123456');
    expect(msg).toContain('Mercedes-Benz C180 2025');
    expect(msg).toContain('فرع الإسماعيلية');
    expect(msg).toContain('2026-12-20');
  });
});
