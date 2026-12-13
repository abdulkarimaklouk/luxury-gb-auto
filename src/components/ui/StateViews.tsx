import type { ReactNode } from 'react';
import { AlertTriangle, CarFront } from 'lucide-react';
import { Button } from './Button';

export function LoadingSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      aria-busy="true"
      aria-label="جاري تحميل السيارات"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-[#E4E4E1] bg-white overflow-hidden animate-pulse"
        >
          <div className="aspect-[16/10] bg-[#ECECE8]" />
          <div className="p-5 space-y-3">
            <div className="h-4 w-24 rounded bg-[#E4E4E1]" />
            <div className="h-6 w-3/4 rounded bg-[#E4E4E1]" />
            <div className="h-5 w-1/2 rounded bg-[#E4E4E1]" />
            <div className="h-10 w-full rounded-lg bg-[#ECECE8] mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface StateViewProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionTo?: string;
  icon?: ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  actionTo,
  icon,
}: StateViewProps) {
  return (
    <div className="rounded-xl border border-[#E4E4E1] bg-white px-6 py-14 text-center flex flex-col items-center max-w-2xl mx-auto shadow-[0_2px_18px_rgba(0,0,0,0.03)]">
      <div className="h-14 w-14 rounded-xl bg-[#0A0A0A] border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] mb-4">
        {icon ?? <CarFront className="h-7 w-7" aria-hidden="true" />}
      </div>
      <h3 className="text-xl font-bold text-[#0A0A0A]">{title}</h3>
      <p className="mt-2 text-sm sm:text-base text-[#52525B] leading-relaxed max-w-md">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary" className="mt-6">
          {actionLabel}
        </Button>
      )}
      {actionLabel && actionTo && !onAction && (
        <Button to={actionTo} variant="primary" className="mt-6">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'تعذر تحميل البيانات',
  description = 'حدث خطأ غير متوقع أثناء عرض المحتوى. يُرجى المحاولة مرة أخرى.',
  actionLabel = 'إعادة المحاولة',
  onAction,
  actionTo,
}: Partial<StateViewProps>) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-12 text-center flex flex-col items-center max-w-2xl mx-auto"
    >
      <div className="h-14 w-14 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] flex items-center justify-center text-[#B91C1C] mb-4">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-bold text-[#0A0A0A]">{title}</h3>
      <p className="mt-2 text-sm text-[#52525B] max-w-md">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary" className="mt-6">
          {actionLabel}
        </Button>
      )}
      {actionLabel && actionTo && !onAction && (
        <Button to={actionTo} variant="primary" className="mt-6">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
