import type { TrackedRequestKind, TrackedRequestRecord } from '../../types/tracking';

export interface TrackingStepItem {
  key: string;
  labelAr: string;
}

export const REQUEST_KIND_LABELS: Record<TrackedRequestKind, string> = {
  appointment: 'موعد معاينة / تعاقد',
  installment_quote: 'طلب عرض تقسيط',
  inquiry: 'استفسار عميل',
};

export const TRACKING_STATUS_BADGES: Record<string, { label: string; className: string }> = {
  pending_confirmation: {
    label: 'قيد التأكيد الهاتفي',
    className: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  confirmed: {
    label: 'مؤكد',
    className: 'text-[#0F5132] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  completed: {
    label: 'مكتمل',
    className: 'text-[#0A0A0A] bg-[#F4F4F2] border-[#D4D4D0]',
  },
  cancelled: {
    label: 'ملغي',
    className: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FCA5A5]',
  },
  new: {
    label: 'طلب جديد',
    className: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  reviewing: {
    label: 'قيد المراجعة التمويلية',
    className: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]',
  },
  approved: {
    label: 'موافقة مبدئية',
    className: 'text-[#0F5132] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  contacted: {
    label: 'تم التواصل',
    className: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]',
  },
  closed: {
    label: 'مغلق',
    className: 'text-[#52525B] bg-[#F4F4F2] border-[#D4D4D0]',
  },
};

export function getTimelineSteps(record: TrackedRequestRecord): TrackingStepItem[] {
  if (record.kind === 'appointment') {
    return [
      { key: 'pending_confirmation', labelAr: 'استلام الطلب' },
      { key: 'confirmed', labelAr: 'تأكيد الموعد' },
      { key: 'completed', labelAr: 'إتمام الزيارة' },
    ];
  }
  if (record.kind === 'installment_quote') {
    return [
      { key: 'new', labelAr: 'استلام طلب التقسيط' },
      { key: 'reviewing', labelAr: 'مراجعة التمويل' },
      { key: 'approved', labelAr: 'الموافقة المبدئية' },
      { key: 'closed', labelAr: 'إغلاق الملف' },
    ];
  }
  return [
    { key: 'new', labelAr: 'استلام الاستفسار' },
    { key: 'contacted', labelAr: 'تواصل المبيعات' },
    { key: 'closed', labelAr: 'إغلاق الاستفسار' },
  ];
}
