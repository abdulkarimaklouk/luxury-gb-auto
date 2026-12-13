import { DEALERSHIP_CONFIG } from '../config/dealership';
import type { AppointmentRecord } from '../types/booking';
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

export function buildVehicleWhatsAppUrl(
  vehicle: VehicleRecord,
  selectedVariant?: VehicleVariant | null,
  phoneNumber: string = DEALERSHIP_CONFIG.whatsapp.number
): string {
  return buildWhatsAppUrl(
    buildVehicleInquiryMessage(vehicle, selectedVariant),
    phoneNumber
  );
}

export function buildGeneralInquiryMessage(topic?: string): string {
  if (topic) {
    return `مرحباً Luxury GB Auto،\nأرغب في الاستفسار عن: ${topic}`;
  }
  return 'مرحباً Luxury GB Auto،\nأرغب في التواصل مع فريق المبيعات للاستفسار عن السيارات المتاحة.';
}

export function buildBookingSummaryMessage(record: AppointmentRecord): string {
  const purposeLabel =
    record.purpose === 'inspection'
      ? 'حجز معاينة سيارة'
      : 'حجز موعد للعقد ومناقشة الشراء';

  const lines = [
    'مرحباً Luxury GB Auto،',
    `أرسلت طلب (${purposeLabel}) عبر الموقع وأرغب في تأكيده:`,
    `رقم المرجع التجريبي: ${record.referenceId}`,
    `السيارة: ${record.vehicleTitle}`,
    record.variantName ? `الفئة: ${record.variantName}` : null,
    `الفرع المفضل: ${record.branchNameAr}`,
    `التاريخ المفضل: ${record.preferredDate}`,
    `الفترة المفضلة: ${record.preferredTime}`,
    record.purpose === 'contract' && record.purchasePreference
      ? `طريقة الشراء للمناقشة: ${
          record.purchasePreference === 'cash' ? 'نقدي (كاش)' : 'مناقشة الخيارات المتاحة بالمعرض'
        }`
      : null,
    `الاسم: ${record.customerName}`,
    `الهاتف: ${record.customerPhone}`,
    record.notes ? `ملاحظات: ${record.notes}` : null,
  ].filter(Boolean);

  return lines.join('\n');
}
