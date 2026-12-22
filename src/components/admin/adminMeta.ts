import type { InquiryStatus } from '../../services/adminService';
import type { InstallmentQuoteStatus } from '../../services/installmentService';
import type { AppointmentRecord } from '../../types/booking';
import type { VehicleRecord } from '../../types/vehicle';

export const APPOINTMENT_STATUS_OPTIONS: Array<{
  value: AppointmentRecord['status'];
  label: string;
  badgeClass: string;
}> = [
  {
    value: 'pending_confirmation',
    label: 'قيد التأكيد',
    badgeClass: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  {
    value: 'confirmed',
    label: 'مؤكد',
    badgeClass: 'text-[#0F5132] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  {
    value: 'completed',
    label: 'مكتمل',
    badgeClass: 'text-[#0A0A0A] bg-[#F4F4F2] border-[#D4D4D0]',
  },
  {
    value: 'cancelled',
    label: 'ملغي',
    badgeClass: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FCA5A5]',
  },
];

export const INQUIRY_STATUS_OPTIONS: Array<{
  value: InquiryStatus;
  label: string;
  badgeClass: string;
}> = [
  {
    value: 'new',
    label: 'جديد',
    badgeClass: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  {
    value: 'contacted',
    label: 'تم التواصل',
    badgeClass: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]',
  },
  {
    value: 'closed',
    label: 'مغلق',
    badgeClass: 'text-[#52525B] bg-[#F4F4F2] border-[#D4D4D0]',
  },
];

export const QUOTE_STATUS_OPTIONS: Array<{
  value: InstallmentQuoteStatus;
  label: string;
  badgeClass: string;
}> = [
  {
    value: 'new',
    label: 'جديد',
    badgeClass: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  {
    value: 'reviewing',
    label: 'قيد المراجعة',
    badgeClass: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]',
  },
  {
    value: 'approved',
    label: 'موافقة مبدئية',
    badgeClass: 'text-[#0F5132] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  {
    value: 'closed',
    label: 'مغلق',
    badgeClass: 'text-[#52525B] bg-[#F4F4F2] border-[#D4D4D0]',
  },
];

export const AVAILABILITY_OPTIONS: Array<{
  value: VehicleRecord['availability'];
  label: string;
  badgeClass: string;
}> = [
  {
    value: 'available',
    label: 'متاحة',
    badgeClass: 'text-[#0F5132] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  {
    value: 'reserved',
    label: 'محجوزة مبدئياً',
    badgeClass: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  {
    value: 'inquiry',
    label: 'بالتنسيق المسبق',
    badgeClass: 'text-[#52525B] bg-[#F4F4F2] border-[#D4D4D0]',
  },
];

export function formatShortDateAr(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
