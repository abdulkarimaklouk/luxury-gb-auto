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
          className="rounded-2xl border border-white/10 bg-[#18181D] overflow-hidden animate-pulse"
        >
          <div className="aspect-[16/10] bg-[#24242B]" />
          <div className="p-5 space-y-3">
            <div className="h-4 w-24 rounded bg-[#2B2A30]" />
            <div className="h-6 w-3/4 rounded bg-[#2B2A30]" />
            <div className="h-5 w-1/2 rounded bg-[#2B2A30]" />
            <div className="h-10 w-full rounded-xl bg-[#24242B] mt-4" />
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
    <div className="rounded-2xl border border-[#D4BD82]/20 bg-[#16161A] px-6 py-14 text-center flex flex-col items-center max-w-2xl mx-auto">
      <div className="h-14 w-14 rounded-2xl bg-[#D4BD82]/10 border border-[#D4BD82]/25 flex items-center justify-center text-[#D4BD82] mb-4">
        {icon ?? <CarFront className="h-7 w-7" aria-hidden="true" />}
      </div>
      <h3 className="text-xl font-bold text-[#F4F3EF]">{title}</h3>
      <p className="mt-2 text-sm sm:text-base text-[#B8B4AA] leading-relaxed max-w-md">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="secondary" className="mt-6">
          {actionLabel}
        </Button>
      )}
      {actionLabel && actionTo && !onAction && (
        <Button to={actionTo} variant="secondary" className="mt-6">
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
      className="rounded-2xl border border-[#8C1D24]/60 bg-[#1A1214] px-6 py-12 text-center flex flex-col items-center max-w-2xl mx-auto"
    >
      <div className="h-14 w-14 rounded-2xl bg-[#8C1D24]/25 border border-[#8C1D24]/60 flex items-center justify-center text-[#FF8A94] mb-4">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-bold text-[#F4F3EF]">{title}</h3>
      <p className="mt-2 text-sm text-[#B8B4AA] max-w-md">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="secondary" className="mt-6">
          {actionLabel}
        </Button>
      )}
      {actionLabel && actionTo && !onAction && (
        <Button to={actionTo} variant="secondary" className="mt-6">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
