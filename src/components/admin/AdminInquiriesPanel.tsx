import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Phone, RefreshCw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  fetchAdminInquiries,
  updateAdminInquiryStatus,
  type AdminInquiryRecord,
  type InquiryStatus,
} from '../../services/adminService';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/StateViews';
import { formatShortDateAr, INQUIRY_STATUS_OPTIONS } from './adminMeta';

interface AdminInquiriesPanelProps {
  onDataChanged?: () => void;
}

const SOURCE_LABELS_AR: Record<string, string> = {
  contact_page: 'صفحة التواصل',
  installment_quote: 'عرض تقسيط',
  vehicle_inquiry: 'صفحة سيارة',
};

export function AdminInquiriesPanel({ onDataChanged }: AdminInquiriesPanelProps) {
  const searchId = useId();
  const statusId = useId();

  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [updatingRef, setUpdatingRef] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<InquiryStatus | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchAdminInquiries();
      setInquiries(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل قائمة الاستفسارات.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter && inq.status !== statusFilter) return false;
      if (!q) return true;
      return [inq.referenceId, inq.customerName, inq.customerPhone, inq.message]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [inquiries, statusFilter, searchQuery]);

  const handleStatusChange = async (referenceId: string, nextStatus: InquiryStatus) => {
    setUpdatingRef(referenceId);
    setError(null);
    setFeedback(null);
    try {
      await updateAdminInquiryStatus(referenceId, nextStatus);
      setInquiries((prev) =>
        prev.map((item) =>
          item.referenceId === referenceId ? { ...item, status: nextStatus } : item
        )
      );
      setFeedback(`تم تحديث حالة الاستفسار ${referenceId} بنجاح.`);
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث حالة الاستفسار.');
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
              إدارة استفسارات العملاء ({filtered.length})
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              مراجعة رسائل العملاء وتحديث حالة المتابعة (جديد / تم التواصل / مغلق).
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => void loadInquiries()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>تحديث</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor={searchId} className="block text-xs font-semibold text-[#52525B]">
              بحث في الاستفسارات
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
                placeholder="اسم العميل، رقم الهاتف، المرجع، نص الرسالة..."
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
              onChange={(e) => setStatusFilter(e.target.value as InquiryStatus | '')}
              className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-white px-3 py-2 text-sm text-[#0A0A0A] cursor-pointer"
            >
              <option value="">جميع الحالات</option>
              {INQUIRY_STATUS_OPTIONS.map((opt) => (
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
          title="لا توجد استفسارات مطابقة"
          description="ستظهر جميع رسائل واستفسارات العملاء الواردة هنا."
        />
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="جدول استفسارات العملاء"
          className="admin-table-wrapper shadow-xs"
        >
          <table className="admin-data-table text-sm">
            <thead>
              <tr className="border-b border-[#E4E4E1] text-xs text-[#71717A]">
                <th className="py-3.5 px-4 font-semibold">المرجع والمصدر</th>
                <th className="py-3.5 px-4 font-semibold">العميل</th>
                <th className="py-3.5 px-4 font-semibold">نص الاستفسار</th>
                <th className="py-3.5 px-4 font-semibold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFED]">
              {filtered.map((inq) => (
                <tr key={inq.referenceId} className="hover:bg-[#FAF9F6] transition-colors">
                  <td data-label="المرجع والمصدر" className="py-3.5 px-4 align-top">
                    <div className="space-y-1">
                      <span className="block text-xs font-bold tabular-nums text-[#0A0A0A]" dir="ltr">
                        {inq.referenceId}
                      </span>
                      <span className="inline-block rounded-md border border-[#E4E4E1] bg-[#F7F7F5] px-2 py-0.5 text-[11px] font-medium text-[#52525B]">
                        {SOURCE_LABELS_AR[inq.source] ?? inq.source}
                      </span>
                      <span className="block text-[11px] text-[#71717A]">
                        {formatShortDateAr(inq.createdAt)}
                      </span>
                    </div>
                  </td>

                  <td data-label="العميل" className="py-3.5 px-4 align-top">
                    <p className="font-semibold text-[#0A0A0A]">{inq.customerName}</p>
                    <a
                      href={`tel:${inq.customerPhone}`}
                      className="inline-flex items-center gap-1 text-xs text-[#9A7835] hover:underline tabular-nums mt-0.5"
                      dir="ltr"
                    >
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span>{inq.customerPhone}</span>
                    </a>
                  </td>

                  <td data-label="نص الاستفسار" className="py-3.5 px-4 align-top">
                    <p className="text-xs sm:text-sm text-[#3F3F46] leading-relaxed max-w-xl whitespace-pre-line">
                      {inq.message}
                    </p>
                    {inq.vehicleId && (
                      <Link
                        to={`/vehicles/${inq.vehicleId}`}
                        className="inline-block mt-1.5 text-xs font-semibold text-[#9A7835] hover:underline"
                      >
                        عرض السيارة المرتبطة ({inq.vehicleId})
                      </Link>
                    )}
                  </td>

                  <td data-label="الحالة" className="py-3.5 px-4 align-top">
                    <select
                      aria-label={`تغيير حالة الاستفسار ${inq.referenceId}`}
                      disabled={updatingRef === inq.referenceId}
                      value={inq.status}
                      onChange={(e) =>
                        void handleStatusChange(inq.referenceId, e.target.value as InquiryStatus)
                      }
                      className="min-h-[40px] rounded-lg border border-[#D4D4D0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#0A0A0A] cursor-pointer disabled:opacity-50"
                    >
                      {INQUIRY_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
