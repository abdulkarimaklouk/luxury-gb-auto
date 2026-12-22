import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Phone, RefreshCw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchAdminQuotes, updateAdminQuoteStatus } from '../../services/adminService';
import type {
  InstallmentQuoteRecord,
  InstallmentQuoteStatus,
} from '../../services/installmentService';
import { formatPriceEGP } from '../../utils/formatters';
import { FINANCING_PROGRAMS } from '../../utils/installmentCalculator';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/StateViews';
import { formatShortDateAr, QUOTE_STATUS_OPTIONS } from './adminMeta';

interface AdminQuotesPanelProps {
  onDataChanged?: () => void;
}

export function AdminQuotesPanel({ onDataChanged }: AdminQuotesPanelProps) {
  const searchId = useId();
  const statusId = useId();

  const [quotes, setQuotes] = useState<InstallmentQuoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [updatingRef, setUpdatingRef] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<InstallmentQuoteStatus | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchAdminQuotes();
      setQuotes(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل طلبات التقسيط.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuotes();
  }, [loadQuotes]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return quotes.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (!q) return true;
      return [
        item.referenceId,
        item.customerName,
        item.customerPhone,
        item.vehicleTitle,
        item.variantName ?? '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [quotes, statusFilter, searchQuery]);

  const handleStatusChange = async (
    referenceId: string,
    nextStatus: InstallmentQuoteStatus
  ) => {
    setUpdatingRef(referenceId);
    setError(null);
    setFeedback(null);
    try {
      await updateAdminQuoteStatus(referenceId, nextStatus);
      setQuotes((prev) =>
        prev.map((item) =>
          item.referenceId === referenceId ? { ...item, status: nextStatus } : item
        )
      );
      setFeedback(`تم تحديث حالة طلب التقسيط ${referenceId} بنجاح.`);
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث حالة طلب التقسيط.');
    } finally {
      setUpdatingRef(null);
    }
  };

  return (
    <div className="space-y-6">
      <search className="rounded-xl border border-[#E4E4E1] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0A0A0A] tabular-nums">
              إدارة طلبات التقسيط والتمويل ({filtered.length})
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              مراجعة خطط المقدم والأقساط المطلوبة وتحديث حالة الموافقة لكل طلب.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => void loadQuotes()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>تحديث</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor={searchId} className="block text-xs font-semibold text-[#52525B]">
              بحث في طلبات التقسيط
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="اسم العميل، الهاتف، السيارة، رقم المرجع..."
                className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-[#FAF9F6] pr-9 pl-3 py-2 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor={statusId} className="block text-xs font-semibold text-[#52525B]">
              تصفية حسب الحالة
            </label>
            <select
              id={statusId}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as InstallmentQuoteStatus | '')}
              className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-white px-3 py-2 text-sm text-[#0A0A0A] cursor-pointer"
            >
              <option value="">جميع الحالات</option>
              {QUOTE_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </search>

      {error && (
        <div role="alert" className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]">
          {error}
        </div>
      )}

      {feedback && (
        <div role="status" className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-sm text-[#0F5132]">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-white border border-[#E4E4E1] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="لا توجد طلبات تقسيط مطابقة"
          description="ستظهر طلبات التقسيط المرسلة من حاسبة التمويل هنا."
        />
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="جدول طلبات التقسيط"
          className="admin-table-wrapper shadow-xs"
        >
          <table className="admin-data-table text-sm">
            <thead>
              <tr className="border-b border-[#E4E4E1] text-xs text-[#71717A]">
                <th className="py-3.5 px-4 font-semibold">المرجع</th>
                <th className="py-3.5 px-4 font-semibold">العميل</th>
                <th className="py-3.5 px-4 font-semibold">السيارة</th>
                <th className="py-3.5 px-4 font-semibold">خطة التمويل</th>
                <th className="py-3.5 px-4 font-semibold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFED]">
              {filtered.map((q) => {
                const programName =
                  FINANCING_PROGRAMS.find((p) => p.id === q.programId)?.nameAr ?? q.programId;
                return (
                  <tr key={q.referenceId} className="hover:bg-[#FAF9F6] transition-colors">
                    <td data-label="المرجع" className="py-3.5 px-4 align-top">
                      <span className="block text-xs font-bold tabular-nums text-[#0A0A0A]" dir="ltr">
                        {q.referenceId}
                      </span>
                      <span className="block text-[11px] text-[#71717A] mt-0.5">
                        {formatShortDateAr(q.createdAt)}
                      </span>
                    </td>

                    <td data-label="العميل" className="py-3.5 px-4 align-top">
                      <p className="font-semibold text-[#0A0A0A]">{q.customerName}</p>
                      <a
                        href={`tel:${q.customerPhone}`}
                        className="inline-flex items-center gap-1 text-xs text-[#9A7835] hover:underline tabular-nums mt-0.5"
                        dir="ltr"
                      >
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>{q.customerPhone}</span>
                      </a>
                    </td>

                    <td data-label="السيارة" className="py-3.5 px-4 align-top">
                      <Link
                        to={`/vehicles/${q.vehicleId}`}
                        className="font-semibold text-[#0A0A0A] hover:text-[#9A7835] transition-colors"
                      >
                        {q.vehicleTitle}
                      </Link>
                      {q.variantName && (
                        <p className="text-xs text-[#52525B] mt-0.5">الفئة: {q.variantName}</p>
                      )}
                      <p className="text-[11px] text-[#71717A] tabular-nums mt-0.5">
                        السعر: {formatPriceEGP(q.vehiclePriceEGP)}
                      </p>
                      {q.notes && (
                        <p className="text-[11px] text-[#52525B] bg-[#F7F7F5] rounded px-2 py-1 border border-[#EFEFED] mt-1 max-w-xs">
                          {q.notes}
                        </p>
                      )}
                    </td>

                    <td data-label="خطة التمويل" className="py-3.5 px-4 align-top text-xs space-y-0.5">
                      <p className="font-bold text-[#9A7835] tabular-nums">
                        {formatPriceEGP(q.monthlyInstallmentEGP)} / شهر
                      </p>
                      <p className="text-[#0A0A0A] tabular-nums">
                        مقدم {formatPriceEGP(q.downPaymentEGP)} ({q.downPaymentPercent}%)
                      </p>
                      <p className="text-[#71717A] tabular-nums">
                        {q.months} شهراً • {programName}
                      </p>
                    </td>

                    <td data-label="الحالة" className="py-3.5 px-4 align-top">
                      <select
                        aria-label={`تغيير حالة طلب التقسيط ${q.referenceId}`}
                        disabled={updatingRef === q.referenceId}
                        value={q.status}
                        onChange={(e) =>
                          void handleStatusChange(
                            q.referenceId,
                            e.target.value as InstallmentQuoteStatus
                          )
                        }
                        className="min-h-[40px] rounded-lg border border-[#D4D4D0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#0A0A0A] cursor-pointer disabled:opacity-50"
                      >
                        {QUOTE_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
