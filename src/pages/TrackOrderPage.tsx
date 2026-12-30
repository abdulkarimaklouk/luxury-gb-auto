import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { TrackingLookupForm } from '../components/tracking/TrackingLookupForm';
import { TrackingResultCard } from '../components/tracking/TrackingResultCard';
import { lookupTrackedRequestWithApi } from '../services/trackingService';
import type { TrackedRequestRecord, TrackingLookupInput } from '../types/tracking';

export function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') ?? '';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<TrackedRequestRecord | null>(null);

  const handleLookup = async (input: TrackingLookupInput) => {
    setLoading(true);
    setError(null);
    setRecord(null);
    setSearchParams({ ref: input.referenceId }, { replace: true });
    try {
      const found = await lookupTrackedRequestWithApi(input);
      setRecord(found);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'لم يتم العثور على طلب مطابق، تأكد من رقم المرجع ورقم الهاتف.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      <section className="border-b border-white/10 bg-[#080808] text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-3">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
            <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
            <span>متابعة الطلبات — Luxury GB Auto</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">تتبع حالة طلبك برقم المرجع</h1>
          <p className="text-sm sm:text-base text-[#A1A1AA] max-w-2xl">
            تابع حالة موعد المعاينة أو التعاقد أو طلب التقسيط أو الاستفسار فوراً بدون تسجيل دخول
            باستخدام رقم المرجع ورقم هاتفك.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        <TrackingLookupForm
          initialReferenceId={initialRef}
          loading={loading}
          onSubmitLookup={handleLookup}
        />

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-5 py-4 flex items-center gap-3 text-sm text-[#B91C1C]"
          >
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {record && <TrackingResultCard record={record} />}
      </div>
    </div>
  );
}
