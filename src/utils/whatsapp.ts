import { DEALERSHIP_CONFIG } from '../config/dealership';
import type { VehicleRecord, VehicleVariant } from '../types/vehicle';
import { formatPriceEGP } from './formatters';

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = DEALERSHIP_CONFIG.whatsapp.number
): string {
  const sanitized = phoneNumber.replace(/\D/g, '');
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}

export function buildVehicleInquiryMessage(
  vehicle: VehicleRecord,
  selectedVariant?: VehicleVariant | null
): string {
  const priceText = selectedVariant?.officialPriceEGP
    ? formatPriceEGP(selectedVariant.officialPriceEGP)
    : vehicle.priceEGP
    ? formatPriceEGP(vehicle.priceEGP)
    : vehicle.officialPriceRangeEGP
    ? `${formatPriceEGP(vehicle.officialPriceRangeEGP[0])} - ${formatPriceEGP(
        vehicle.officialPriceRangeEGP[1]
      )}`
    : 'السعر عند الاستفسار';

  const lines = [
    'مرحباً Luxury GB Auto،',
    'أنا مهتم بالسيارة التالية:',
    `السيارة: ${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
    selectedVariant ? `الفئة: ${selectedVariant.nameAr}` : vehicle.trim ? `الفئة: ${vehicle.trim}` : null,
    `الحالة: ${vehicle.condition === 'new' ? 'جديدة (زيرو)' : 'مستعملة'}`,
    `السعر: ${priceText}`,
    `مرجع السيارة: ${vehicle.id}`,
    'أرجو تزويدي بمزيد من التفاصيل وإمكانية المعاينة.',
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildGeneralInquiryMessage(topic?: string): string {
  if (topic) {
    return `مرحباً Luxury GB Auto،\nأرغب في الاستفسار عن: ${topic}`;
  }
  return 'مرحباً Luxury GB Auto،\nأرغب في التواصل مع فريق المبيعات للاستفسار عن السيارات المتاحة.';
}
