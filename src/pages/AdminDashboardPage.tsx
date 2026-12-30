import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  Activity,
  ArrowLeft,
  Calculator,
  CalendarCheck,
  CarFront,
  Database,
  LayoutDashboard,
  MessageSquareText,
  RefreshCw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { AdminAppointmentsPanel } from '../components/admin/AdminAppointmentsPanel';
import { AdminInquiriesPanel } from '../components/admin/AdminInquiriesPanel';
import { AdminQuotesPanel } from '../components/admin/AdminQuotesPanel';
import { AdminVehicleDetailsModal } from '../components/admin/AdminVehicleDetailsModal';
import { AdminVehiclesPanel } from '../components/admin/AdminVehiclesPanel';
import {
  APPOINTMENT_STATUS_OPTIONS,
  INQUIRY_STATUS_OPTIONS,
  QUOTE_STATUS_OPTIONS,
} from '../components/admin/adminMeta';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/StateViews';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdminOverview,
  fetchSystemHealth,
  updateAdminAppointmentStatus,
  updateAdminInquiryStatus,
  updateAdminQuoteStatus,
  type AdminOverviewData,
  type InquiryStatus,
  type SystemHealthData,
} from '../services/adminService';
import type { InstallmentQuoteStatus } from '../services/installmentService';
import type { AppointmentRecord } from '../types/booking';
import type { VehicleRecord } from '../types/vehicle';
import { formatPriceEGP } from '../utils/formatters';

type AdminTabId = 'overview' | 'appointments' | 'inquiries' | 'quotes' | 'vehicles';

const ADMIN_TABS: Array<{
  id: AdminTabId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'appointments', label: 'المواعيد', icon: CalendarCheck },
  { id: 'inquiries', label: 'الاستفسارات', icon: MessageSquareText },
  { id: 'quotes', label: 'طلبات التقسيط', icon: Calculator },
  { id: 'vehicles', label: 'إدارة السيارات', icon: CarFront },
];

function formatUptimeAr(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}س ${mins}د`;
  if (mins > 0) return `${mins}د ${secs}ث`;
  return `${secs}ث`;
}

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [health, setHealth] = useState<SystemHealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingRef, setUpdatingRef] = useState<string | null>(null);

  const [detailsVehicle, setDetailsVehicle] = useState<VehicleRecord | null>(null);
  const [lastUpdatedVehicle, setLastUpdatedVehicle] = useState<VehicleRecord | null>(null);

  const tabRefs = useRef<Record<AdminTabId, HTMLButtonElement | null>>({
    overview: null,
    appointments: null,
    inquiries: null,
    quotes: null,
    vehicles: null,
  });

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewRes, healthRes] = await Promise.all([
        fetchAdminOverview(),
        fetchSystemHealth().catch(() => null),
      ]);
      setData(overviewRes);
      setHealth(healthRes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر تحميل بيانات لوحة الإدارة. تأكد من تشغيل الخادم وتسجيل الدخول بحساب الإدارة.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadOverview();
    } else {
      setLoading(false);
    }
  }, [user?.role, loadOverview]);

  const selectTab = (tabId: AdminTabId) => {
    setActiveTab(tabId);
    tabRefs.current[tabId]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex = -1;
    // RTL tablist: ArrowLeft moves forward, ArrowRight moves backward
    if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex + 1) % ADMIN_TABS.length;
    } else if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex - 1 + ADMIN_TABS.length) % ADMIN_TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = ADMIN_TABS.length - 1;
    }

    if (nextIndex >= 0) {
      e.preventDefault();
      const targetTab = ADMIN_TABS[nextIndex];
      tabRefs.current[targetTab.id]?.focus();
      tabRefs.current[targetTab.id]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-20">
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-8 text-center space-y-4">
          <ShieldAlert className="h-10 w-10 text-[#B91C1C] mx-auto" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[#0A0A0A]">صلاحيات إدارة مطلوبة</h1>
          <p className="text-sm text-[#52525B]">
            هذه الصفحة مخصصة لفريق إدارة معرض Luxury GB Auto فقط.
          </p>
          <Button to="/account" variant="primary">
            <span>العودة إلى حسابي</span>
          </Button>
        </div>
      </section>
    );
  }

  const handleOverviewAppointmentStatus = async (
    referenceId: string,
    nextStatus: AppointmentRecord['status']
  ) => {
    setUpdatingRef(referenceId);
    try {
      await updateAdminAppointmentStatus(referenceId, nextStatus);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث حالة الموعد.');
    } finally {
      setUpdatingRef(null);
    }
  };

  const handleOverviewInquiryStatus = async (
    referenceId: string,
    nextStatus: InquiryStatus
  ) => {
    setUpdatingRef(referenceId);
    try {
      await updateAdminInquiryStatus(referenceId, nextStatus);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث حالة الاستفسار.');
    } finally {
      setUpdatingRef(null);
    }
  };

  const handleOverviewQuoteStatus = async (
    referenceId: string,
    nextStatus: InstallmentQuoteStatus
  ) => {
    setUpdatingRef(referenceId);
    try {
      await updateAdminQuoteStatus(referenceId, nextStatus);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث حالة طلب التقسيط.');
    } finally {
      setUpdatingRef(null);
    }
  };

  const getTabBadge = (tabId: AdminTabId): number | null => {
    if (!data) return null;
    if (tabId === 'appointments' && data.appointments.pending > 0) return data.appointments.pending;
    if (tabId === 'inquiries' && data.inquiries.newCount > 0) return data.inquiries.newCount;
    if (tabId === 'quotes' && data.installmentQuotes.newCount > 0)
      return data.installmentQuotes.newCount;
    if (tabId === 'vehicles') return data.vehicles.total;
    return null;
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
              <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
              <span>لوحة التحكم — Luxury GB Auto</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0A0A0A] mt-1">
              إدارة عمليات ومخزون المعرض
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {health && (
              <div
                role="status"
                aria-label="حالة الخادم وقاعدة البيانات"
                className="inline-flex flex-wrap items-center gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2 text-xs text-[#0F5132]"
              >
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                  <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>الخادم متصل</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[#0F5132]/85">
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>SQLite ({health.vehiclesCount} سيارة)</span>
                </span>
                <span className="text-[#0F5132]/80 tabular-nums">
                  التشغيل: {formatUptimeAr(health.uptimeSeconds)}
                </span>
              </div>
            )}
            <Button onClick={() => void loadOverview()} variant="secondary" disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>تحديث المؤشرات</span>
            </Button>
          </div>
        </div>

        {/* Accessible Single-Row Tab Navigation */}
        <div className="bg-white rounded-xl border border-[#E4E4E1] px-2 sm:px-4 shadow-xs">
          <div className="admin-tablist" role="tablist" aria-label="أقسام لوحة الإدارة">
            {ADMIN_TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              const badge = getTabBadge(tab.id);
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  id={`admin-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className="admin-tab"
                >
                  <Icon
                    className={`h-4 w-4 ${isSelected ? 'text-[#C5A059]' : 'text-[#71717A]'}`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                  {badge !== null && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        tab.id === 'vehicles'
                          ? 'bg-[#F4F4F2] text-[#52525B]'
                          : 'bg-[#FAF6EC] text-[#9A7835] border border-[#E6D4A7]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        <div
          role="tabpanel"
          aria-labelledby="admin-tab-overview"
          hidden={activeTab !== 'overview'}
        >
          <div className="space-y-8">
            {loading && !data ? (
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 rounded-xl bg-white border border-[#E4E4E1] animate-pulse"
                  />
                ))}
              </div>
            ) : data ? (
              <>
                {/* KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <button
                    type="button"
                    onClick={() => selectTab('vehicles')}
                    className="text-right rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2 hover:border-[#0A0A0A]/40 transition-colors cursor-pointer"
                  >
                    <CarFront className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                    <p className="text-xs text-[#71717A]">إجمالي السيارات</p>
                    <p className="text-2xl font-bold tabular-nums">{data.vehicles.total}</p>
                    <p className="text-[11px] text-[#52525B]">
                      {data.vehicles.newCount} جديدة • {data.vehicles.usedCount} مستعملة
                    </p>
                  </button>

                  <div className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2">
                    <Users className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                    <p className="text-xs text-[#71717A]">العملاء المسجلون</p>
                    <p className="text-2xl font-bold tabular-nums">{data.customersCount}</p>
                    <p className="text-[11px] text-[#52525B]">حسابات فعالة</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => selectTab('appointments')}
                    className="text-right rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2 hover:border-[#0A0A0A]/40 transition-colors cursor-pointer"
                  >
                    <CalendarCheck className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                    <p className="text-xs text-[#71717A]">المواعيد</p>
                    <p className="text-2xl font-bold tabular-nums">{data.appointments.total}</p>
                    <p className="text-[11px] text-[#9A7835] font-semibold">
                      {data.appointments.pending} قيد التأكيد
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab('inquiries')}
                    className="text-right rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2 hover:border-[#0A0A0A]/40 transition-colors cursor-pointer"
                  >
                    <MessageSquareText className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                    <p className="text-xs text-[#71717A]">الاستفسارات</p>
                    <p className="text-2xl font-bold tabular-nums">{data.inquiries.total}</p>
                    <p className="text-[11px] text-[#52525B]">{data.inquiries.newCount} جديدة</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab('quotes')}
                    className="text-right rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2 hover:border-[#0A0A0A]/40 transition-colors cursor-pointer"
                  >
                    <Calculator className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                    <p className="text-xs text-[#71717A]">طلبات التقسيط</p>
                    <p className="text-2xl font-bold tabular-nums">{data.installmentQuotes.total}</p>
                    <p className="text-[11px] text-[#52525B]">
                      {data.installmentQuotes.newCount} جديدة
                    </p>
                  </button>
                </div>

                {/* Recent Appointments */}
                <section className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-[#0A0A0A]">أحدث طلبات المعاينة والتعاقد</h2>
                    <button
                      type="button"
                      onClick={() => selectTab('appointments')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7835] hover:underline cursor-pointer"
                    >
                      <span>عرض جميع المواعيد</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  {data.recentAppointments.length === 0 ? (
                    <EmptyState
                      title="لا توجد مواعيد مسجلة بعد"
                      description="ستظهر طلبات العملاء هنا بمجرد إرسالها."
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-right border-collapse">
                        <thead>
                          <tr className="border-b border-[#E4E4E1] text-xs text-[#71717A]">
                            <th className="py-3 px-2 font-semibold">المرجع</th>
                            <th className="py-3 px-2 font-semibold">العميل</th>
                            <th className="py-3 px-2 font-semibold">السيارة</th>
                            <th className="py-3 px-2 font-semibold">الفرع والتاريخ</th>
                            <th className="py-3 px-2 font-semibold">الحالة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFEFED]">
                          {data.recentAppointments.map((apt) => (
                            <tr key={apt.referenceId}>
                              <td className="py-3 px-2 text-xs tabular-nums" dir="ltr">
                                {apt.referenceId}
                              </td>
                              <td className="py-3 px-2">
                                <p className="font-semibold text-[#0A0A0A]">{apt.customerName}</p>
                                <p className="text-xs text-[#71717A] tabular-nums" dir="ltr">
                                  {apt.customerPhone}
                                </p>
                              </td>
                              <td className="py-3 px-2">{apt.vehicleTitle}</td>
                              <td className="py-3 px-2 text-xs">
                                <p>{apt.branchNameAr}</p>
                                <p className="text-[#71717A] tabular-nums">{apt.preferredDate}</p>
                              </td>
                              <td className="py-3 px-2">
                                <select
                                  aria-label={`تغيير حالة الموعد ${apt.referenceId}`}
                                  disabled={updatingRef === apt.referenceId}
                                  value={apt.status}
                                  onChange={(e) =>
                                    void handleOverviewAppointmentStatus(
                                      apt.referenceId,
                                      e.target.value as AppointmentRecord['status']
                                    )
                                  }
                                  className="rounded-lg border border-[#D4D4D0] bg-[#F7F7F5] px-2.5 py-1.5 text-xs font-semibold text-[#0A0A0A] cursor-pointer"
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
                </section>

                {/* Recent Inquiries & Installment Quotes */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-[#0A0A0A]">أحدث الاستفسارات</h2>
                      <button
                        type="button"
                        onClick={() => selectTab('inquiries')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7835] hover:underline cursor-pointer"
                      >
                        <span>إدارة الكل</span>
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    {data.recentInquiries.length === 0 ? (
                      <p className="text-sm text-[#71717A]">لا توجد استفسارات حالياً.</p>
                    ) : (
                      <ul className="space-y-3">
                        {data.recentInquiries.map((inq) => (
                          <li
                            key={inq.referenceId}
                            className="rounded-lg border border-[#EFEFED] bg-[#F7F7F5] p-4 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div>
                                <span className="font-bold text-[#0A0A0A]">{inq.customerName}</span>
                                <span className="text-[#71717A] tabular-nums mr-2" dir="ltr">
                                  {inq.customerPhone}
                                </span>
                              </div>
                              <select
                                aria-label={`تغيير حالة الاستفسار ${inq.referenceId}`}
                                disabled={updatingRef === inq.referenceId}
                                value={inq.status}
                                onChange={(e) =>
                                  void handleOverviewInquiryStatus(
                                    inq.referenceId,
                                    e.target.value as InquiryStatus
                                  )
                                }
                                className="rounded-md border border-[#D4D4D0] bg-white px-2 py-1 text-[11px] font-semibold text-[#0A0A0A] cursor-pointer"
                              >
                                {INQUIRY_STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <p className="text-xs text-[#52525B] line-clamp-2">{inq.message}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-[#0A0A0A]">أحدث طلبات التقسيط</h2>
                      <button
                        type="button"
                        onClick={() => selectTab('quotes')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7835] hover:underline cursor-pointer"
                      >
                        <span>إدارة الكل</span>
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    {data.recentQuotes.length === 0 ? (
                      <p className="text-sm text-[#71717A]">لا توجد طلبات تقسيط حالياً.</p>
                    ) : (
                      <ul className="space-y-3">
                        {data.recentQuotes.map((q) => (
                          <li
                            key={q.referenceId}
                            className="rounded-lg border border-[#EFEFED] bg-[#F7F7F5] p-4 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[#0A0A0A]">{q.vehicleTitle}</span>
                              <select
                                aria-label={`تغيير حالة طلب التقسيط ${q.referenceId}`}
                                disabled={updatingRef === q.referenceId}
                                value={q.status}
                                onChange={(e) =>
                                  void handleOverviewQuoteStatus(
                                    q.referenceId,
                                    e.target.value as InstallmentQuoteStatus
                                  )
                                }
                                className="rounded-md border border-[#D4D4D0] bg-white px-2 py-1 text-[11px] font-semibold text-[#0A0A0A] cursor-pointer"
                              >
                                {QUOTE_STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="text-[#52525B]">
                                {q.customerName} • مقدم {formatPriceEGP(q.downPaymentEGP)} •{' '}
                                {q.months} شهراً
                              </span>
                              <span className="text-[#9A7835] font-semibold tabular-nums">
                                {formatPriceEGP(q.monthlyInstallmentEGP)} / شهر
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </>
            ) : null}
          </div>
        </div>

        {/* TAB 2: APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <div role="tabpanel" aria-labelledby="admin-tab-appointments">
            <AdminAppointmentsPanel onDataChanged={() => void loadOverview()} />
          </div>
        )}

        {/* TAB 3: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div role="tabpanel" aria-labelledby="admin-tab-inquiries">
            <AdminInquiriesPanel onDataChanged={() => void loadOverview()} />
          </div>
        )}

        {/* TAB 4: INSTALLMENT QUOTES */}
        {activeTab === 'quotes' && (
          <div role="tabpanel" aria-labelledby="admin-tab-quotes">
            <AdminQuotesPanel onDataChanged={() => void loadOverview()} />
          </div>
        )}

        {/* TAB 5: VEHICLES INVENTORY */}
        {activeTab === 'vehicles' && (
          <div role="tabpanel" aria-labelledby="admin-tab-vehicles">
            <AdminVehiclesPanel
              onDataChanged={() => void loadOverview()}
              onManageDetails={(vehicle) => setDetailsVehicle(vehicle)}
              externalUpdatedVehicle={lastUpdatedVehicle}
            />
          </div>
        )}
      </div>

      {/* Vehicle Variants & Price History Management Modal */}
      <AdminVehicleDetailsModal
        open={Boolean(detailsVehicle)}
        vehicle={detailsVehicle}
        onClose={() => setDetailsVehicle(null)}
        onVehicleUpdated={(updated) => {
          setLastUpdatedVehicle(updated);
          setDetailsVehicle(updated);
          void loadOverview();
        }}
      />
    </div>
  );
}
