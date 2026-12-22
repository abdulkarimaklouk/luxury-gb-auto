import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { CalendarCheck, FileSignature, Phone, RefreshCw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  fetchAdminAppointments,
  updateAdminAppointmentStatus,
} from '../../services/adminService';
import type { AppointmentPurpose, AppointmentRecord } from '../../types/booking';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/StateViews';
import { APPOINTMENT_STATUS_OPTIONS, formatShortDateAr } from './adminMeta';

interface AdminAppointmentsPanelProps {
  onDataChanged?: () => void;
}

const PURCHASE_PREF_AR: Record<'cash' | 'installment' | 'discuss', string> = {
  cash: 'شراء نقدي',
  installment: 'تقسيط',
  discuss: 'مناقشة بالمعرض',
};

export function AdminAppointmentsPanel({ onDataChanged }: AdminAppointmentsPanelProps) {
  const searchId = useId();
  const statusFilterId = useId();
  const purposeFilterId = useId();
  const branchFilterId = useId();

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [updatingRef, setUpdatingRef] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<AppointmentRecord['status'] | ''>('');
  const [purposeFilter, setPurposeFilter] = useState<AppointmentPurpose | ''>('');
  const [branchFilter, setBranchFilter] = useState<'ismailia' | 'nasr-city' | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchAdminAppointments({
        status: statusFilter,
        purpose: purposeFilter,
        branchId: branchFilter,
      });
      setAppointments(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل قائمة المواعيد.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, purposeFilter, branchFilter]);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return appointments;
    return appointments.filter((apt) =>
      [apt.referenceId, apt.customerName, apt.customerPhone, apt.vehicleTitle, apt.variantName ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [appointments, searchQuery]);

  const handleStatusChange = async (
    referenceId: string,
    nextStatus: AppointmentRecord['status']
  ) => {
    setUpdatingRef(referenceId);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateAdminAppointmentStatus(referenceId, nextStatus);
      setAppointments((prev) =>
        prev.map((item) => (item.referenceId === referenceId ? updated : item))
      );
      setFeedback(`تم تحديث حالة الموعد ${referenceId} بنجاح.`);
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث حالة الموعد.');
    } finally {
      setUpdatingRef(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters Toolbar */}
      <search className="rounded-xl border border-[#E4E4E1] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0A0A0A] tabular-nums">
              إدارة المواعيد والحجوزات ({filtered.length})
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              تصفية حسب الفرع أو الغرض أو الحالة وتحديث حالة كل موعد مباشرة.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => void loadAppointments()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>تحديث</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label htmlFor={searchId} className="block text-xs font-semibold text-[#52525B]">
              بحث سريع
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
                placeholder="اسم العميل، الهاتف، المرجع، السيارة..."
                className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-[#FAF9F6] pr-9 pl-3 py-2 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor={statusFilterId} className="block text-xs font-semibold text-[#52525B]">
              الحالة
            </label>
            <select
              id={statusFilterId}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AppointmentRecord['status'] | '')}
              className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-white px-3 py-2 text-sm text-[#0A0A0A] cursor-pointer"
            >
              <option value="">جميع الحالات</option>
              {APPOINTMENT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor={purposeFilterId} className="block text-xs font-semibold text-[#52525B]">
              نوع الموعد
            </label>
            <select
              id={purposeFilterId}
              value={purposeFilter}
              onChange={(e) => setPurposeFilter(e.target.value as AppointmentPurpose | '')}
              className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-white px-3 py-2 text-sm text-[#0A0A0A] cursor-pointer"
            >
              <option value="">الكل (معاينة وتعاقد)</option>
              <option value="inspection">معاينة سيارة</option>
              <option value="contract">موعد عقد وشراء</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor={branchFilterId} className="block text-xs font-semibold text-[#52525B]">
              الفرع
            </label>
            <select
              id={branchFilterId}
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value as 'ismailia' | 'nasr-city' | '')}
              className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-white px-3 py-2 text-sm text-[#0A0A0A] cursor-pointer"
            >
              <option value="">جميع الفروع</option>
              <option value="ismailia">فرع الإسماعيلية</option>
              <option value="nasr-city">فرع مدينة نصر</option>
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
          title="لا توجد مواعيد مطابقة للتصفية الحالية"
          description="جرّب تغيير معايير البحث أو إزالة الفلاتر لعرض جميع الحجوزات."
        />
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="جدول مواعيد العملاء"
          className="admin-table-wrapper shadow-xs"
        >
          <table className="admin-data-table text-sm">
            <thead>
              <tr className="border-b border-[#E4E4E1] text-xs text-[#71717A]">
                <th className="py-3.5 px-4 font-semibold">المرجع والنوع</th>
                <th className="py-3.5 px-4 font-semibold">العميل</th>
                <th className="py-3.5 px-4 font-semibold">السيارة</th>
                <th className="py-3.5 px-4 font-semibold">الفرع والموعد</th>
                <th className="py-3.5 px-4 font-semibold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFED]">
              {filtered.map((apt) => (
                <tr key={apt.referenceId} className="hover:bg-[#FAF9F6] transition-colors">
                  <td data-label="المرجع والنوع" className="py-3.5 px-4 align-top">
                    <div className="space-y-1">
                      <span className="block text-xs font-bold tabular-nums text-[#0A0A0A]" dir="ltr">
                        {apt.referenceId}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#0A0A0A] text-white px-2 py-0.5 text-[11px] font-semibold">
                        {apt.purpose === 'inspection' ? (
                          <CalendarCheck className="h-3 w-3 text-[#C5A059]" aria-hidden="true" />
                        ) : (
                          <FileSignature className="h-3 w-3 text-[#C5A059]" aria-hidden="true" />
                        )}
                        <span>{apt.purpose === 'inspection' ? 'معاينة' : 'تعاقد'}</span>
                      </span>
                      <span className="block text-[11px] text-[#71717A]">
                        {formatShortDateAr(apt.createdAt)}
                      </span>
                    </div>
                  </td>

                  <td data-label="العميل" className="py-3.5 px-4 align-top">
                    <div className="space-y-1">
                      <p className="font-semibold text-[#0A0A0A]">{apt.customerName}</p>
                      <a
                        href={`tel:${apt.customerPhone}`}
                        className="inline-flex items-center gap-1 text-xs text-[#9A7835] hover:underline tabular-nums"
                        dir="ltr"
                      >
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>{apt.customerPhone}</span>
                      </a>
                      {apt.customerEmail && (
                        <p className="text-[11px] text-[#71717A]" dir="ltr">
                          {apt.customerEmail}
                        </p>
                      )}
                    </div>
                  </td>

                  <td data-label="السيارة" className="py-3.5 px-4 align-top">
                    <div className="space-y-1">
                      <Link
                        to={`/vehicles/${apt.vehicleId}`}
                        className="font-semibold text-[#0A0A0A] hover:text-[#9A7835] transition-colors"
                      >
                        {apt.vehicleTitle}
                      </Link>
                      {apt.variantName && (
                        <p className="text-xs text-[#52525B]">الفئة: {apt.variantName}</p>
                      )}
                      {apt.purchasePreference && (
                        <p className="text-[11px] text-[#71717A]">
                          طريقة الشراء: {PURCHASE_PREF_AR[apt.purchasePreference]}
                        </p>
                      )}
                      {apt.notes && (
                        <p className="text-[11px] text-[#52525B] bg-[#F7F7F5] rounded px-2 py-1 border border-[#EFEFED] max-w-xs">
                          {apt.notes}
                        </p>
                      )}
                    </div>
                  </td>

                  <td data-label="الفرع والموعد" className="py-3.5 px-4 align-top text-xs">
                    <p className="font-semibold text-[#0A0A0A]">{apt.branchNameAr}</p>
                    <p className="text-[#52525B] tabular-nums mt-0.5">{apt.preferredDate}</p>
                    <p className="text-[#71717A] tabular-nums">{apt.preferredTime}</p>
                  </td>

                  <td data-label="الحالة" className="py-3.5 px-4 align-top">
                    <select
                      aria-label={`تغيير حالة الموعد ${apt.referenceId}`}
                      disabled={updatingRef === apt.referenceId}
                      value={apt.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          apt.referenceId,
                          e.target.value as AppointmentRecord['status']
                        )
                      }
                      className="min-h-[40px] rounded-lg border border-[#D4D4D0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#0A0A0A] cursor-pointer disabled:opacity-50"
                    >
                      {APPOINTMENT_STATUS_OPTIONS.map((opt) => (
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
