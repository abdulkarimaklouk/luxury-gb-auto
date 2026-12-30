import { Link } from 'react-router-dom';
import type { TrackedRequestRecord } from '../../types/tracking';
import { formatPriceEGP } from '../../utils/formatters';
import { buildGeneralInquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { WhatsAppButton } from '../ui/WhatsAppButton';
import { REQUEST_KIND_LABELS, TRACKING_STATUS_BADGES } from './trackingMeta';
import { TrackingTimeline } from './TrackingTimeline';

interface TrackingResultCardProps {
  record: TrackedRequestRecord;
}

export function TrackingResultCard({ record }: TrackingResultCardProps) {
  const statusBadge = TRACKING_STATUS_BADGES[record.status] ?? {
    label: record.status,
    className: 'text-[#0A0A0A] bg-[#F4F4F2] border-[#D4D4D0]',
  };
  const followUpUrl = buildWhatsAppUrl(
    buildGeneralInquiryMessage(`متابعة حالة الطلب رقم ${record.referenceId} باسم ${record.customerName}`)
  );

  return (
    <article
      aria-live="polite"
      className="rounded-xl border border-[#E4E4E1] border-t-4 border-t-[#C5A059] bg-white p-6 sm:p-8 space-y-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-[#9A7835]">
            {REQUEST_KIND_LABELS[record.kind]}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A0A0A]" dir="ltr">
            {record.referenceId}
          </h2>
        </div>
        <span className={`rounded-md border px-3 py-1.5 text-xs font-bold ${statusBadge.className}`}>
          {statusBadge.label}
        </span>
      </div>

      <TrackingTimeline record={record} />

      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-y border-[#EFEFED] py-5 text-sm">
        <div>
          <dt className="text-xs text-[#71717A]">اسم العميل</dt>
          <dd className="font-semibold text-[#0A0A0A] mt-0.5">{record.customerName}</dd>
        </div>
        {record.vehicleTitle && (
          <div>
            <dt className="text-xs text-[#71717A]">السيارة</dt>
            <dd className="font-semibold text-[#0A0A0A] mt-0.5">
              {record.vehicleId ? (
                <Link to={`/vehicles/${record.vehicleId}`} className="hover:text-[#9A7835]">
                  {record.vehicleTitle}
                </Link>
              ) : (
                record.vehicleTitle
              )}
            </dd>
          </div>
        )}
        {record.branchNameAr && (
          <div>
            <dt className="text-xs text-[#71717A]">الفرع والموعد</dt>
            <dd className="font-semibold text-[#0A0A0A] mt-0.5 tabular-nums">
              {record.branchNameAr} • {record.preferredDate} ({record.preferredTime})
            </dd>
          </div>
        )}
        {typeof record.monthlyInstallmentEGP === 'number' && (
          <div>
            <dt className="text-xs text-[#71717A]">خطة التقسيط</dt>
            <dd className="font-semibold text-[#9A7835] mt-0.5 tabular-nums">
              {formatPriceEGP(record.monthlyInstallmentEGP)}/شهر • {record.months} شهراً (مقدم{' '}
              {record.downPaymentPercent}%)
            </dd>
          </div>
        )}
        {record.message && (
          <div className="sm:col-span-2 lg:col-span-3">
            <dt className="text-xs text-[#71717A]">نص الاستفسار</dt>
            <dd className="text-[#3F3F46] mt-1 leading-relaxed">{record.message}</dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#71717A]">
          هل تحتاج لتعديل الموعد أو استفسار إضافي؟ تواصل مباشرة مع فريقنا.
        </p>
        <WhatsAppButton href={followUpUrl} label="متابعة الطلب عبر واتساب" size="md" />
      </div>
    </article>
  );
}
