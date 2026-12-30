import { Check, XCircle } from 'lucide-react';
import type { TrackedRequestRecord } from '../../types/tracking';
import { getTimelineSteps } from './trackingMeta';

interface TrackingTimelineProps {
  record: TrackedRequestRecord;
}

export function TrackingTimeline({ record }: TrackingTimelineProps) {
  if (record.status === 'cancelled') {
    return (
      <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3.5 flex items-center gap-2.5 text-sm text-[#B91C1C]">
        <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="font-semibold">تم إلغاء هذا الموعد. يمكنك حجز موعد جديد في أي وقت.</span>
      </div>
    );
  }

  const steps = getTimelineSteps(record);
  const currentIdx = Math.max(
    0,
    steps.findIndex((step) => step.key === record.status)
  );

  return (
    <nav aria-label="مراحل تقدم الطلب">
      <ol className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 list-none m-0 p-0">
        {steps.map((step, idx) => {
          const isDone = idx < currentIdx || (idx === currentIdx && idx === steps.length - 1);
          const isCurrent = idx === currentIdx && !isDone;

          return (
            <li
              key={step.key}
              aria-current={isCurrent ? 'step' : undefined}
              className={`rounded-xl border p-3.5 flex items-center gap-3 ${
                isDone
                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#0F5132]'
                  : isCurrent
                  ? 'border-[#C5A059] bg-[#FAF6EC] text-[#0A0A0A]'
                  : 'border-[#E4E4E1] bg-[#F7F7F5] text-[#71717A]'
              }`}
            >
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold shrink-0 tabular-nums ${
                  isDone
                    ? 'bg-[#0F5132] text-white'
                    : isCurrent
                    ? 'bg-[#0A0A0A] text-[#C5A059]'
                    : 'bg-white border border-[#D4D4D0] text-[#71717A]'
                }`}
              >
                {isDone ? <Check className="h-4 w-4" aria-hidden="true" /> : idx + 1}
              </span>
              <span className="text-xs sm:text-sm font-semibold">{step.labelAr}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
