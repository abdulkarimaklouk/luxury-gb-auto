import type { BodyType } from '../types/vehicle';

export const BODY_TYPE_LABELS_AR: Record<BodyType, string> = {
  SUV: 'SUV (دفع رباعي)',
  Sedan: 'سيدان',
  Hatchback: 'هاتشباك',
  Coupe: 'كوبيه',
  MPV: 'MPV (متعددة الاستخدامات)',
  'Mini Van': 'ميني فان',
};

export const BODY_TYPE_SHORT_AR: Record<BodyType, string> = {
  SUV: 'SUV',
  Sedan: 'سيدان',
  Hatchback: 'هاتشباك',
  Coupe: 'كوبيه',
  MPV: 'MPV',
  'Mini Van': 'ميني فان',
};

export function formatPriceEGP(amount?: number | null): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'غير متاح حالياً';
  }
  return `${new Intl.NumberFormat('en-US').format(Math.round(amount))} ج.م`;
}

export function formatPriceNumber(amount: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(amount));
}

export function formatNumberAr(amount: number): string {
  return formatPriceNumber(amount);
}

export function formatMileage(km?: number | null): string {
  if (km === null || km === undefined) {
    return 'غير محدد';
  }
  if (km === 0) {
    return 'زيرو كم';
  }
  return `${new Intl.NumberFormat('en-US').format(km)} كم`;
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7)}`;
  }
  return phone;
}
