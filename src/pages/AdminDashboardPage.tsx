import { useEffect, useState } from 'react';
import {
  Calculator,
  CalendarCheck,
  CarFront,
  MessageSquareText,
  RefreshCw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/StateViews';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/apiClient';
import { formatPriceEGP } from '../utils/formatters';

interface AdminOverviewData {
  vehicles: {
    total: number;
    newCount: number;
    usedCount: number;
    availableCount: number;
    reservedCount: number;
  };
  customersCount: number;
  appointments: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  inquiries: {
    total: number;
    newCount: number;
    contacted: number;
    closed: number;
  };
  installmentQuotes: {
    total: number;
    newCount: number;
    reviewing: number;
    approved: number;
  };
  recentAppointments: Array<{
    referenceId: string;
    purpose: 'inspection' | 'contract';
    vehicleTitle: string;
    branchNameAr: string;
    preferredDate: string;
    customerName: string;
    customerPhone: string;
    status: 'pending_confirmation' | 'confirmed' | 'completed' | 'cancelled';
    createdAt: string;
  }>;
  recentInquiries: Array<{
    referenceId: string;
    customerName: string;
    customerPhone: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
  recentQuotes: Array<{
    referenceId: string;
    vehicleTitle: string;
    downPaymentEGP: number;
    months: number;
    monthlyInstallmentEGP: number;
    customerName: string;
    status: string;
    createdAt: string;
  }>;
}

const STATUS_OPTIONS: Array<{ value: 'pending_confirmation' | 'confirmed' | 'completed' | 'cancelled'; label: string }> = [
  { value: 'pending_confirmation', label: 'قيد التأكيد' },
  { value: 'confirmed', label: 'مؤكد' },
  { value: 'completed', label: 'مكتمل' },
  { value: 'cancelled', label: 'ملغي' },
];

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingRef, setUpdatingRef] = useState<string | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AdminOverviewData>('/admin/overview');
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر تحميل بيانات لوحة الإدارة. تأكد من تشغيل الخادم وتسجيل الدخول بحساب الإدارة.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadOverview();
    } else {
      setLoading(false);
    }
  }, [user?.role]);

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

  const handleStatusChange = async (
    referenceId: string,
    nextStatus: 'pending_confirmation' | 'confirmed' | 'completed' | 'cancelled'
  ) => {
    setUpdatingRef(referenceId);
    try {
      await apiRequest(`/appointments/${encodeURIComponent(referenceId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              recentAppointments: prev.recentAppointments.map((item) =>
                item.referenceId === referenceId ? { ...item, status: nextStatus } : item
              ),
            }
          : prev
      );
    } finally {
      setUpdatingRef(null);
    }
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
              <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
              <span>لوحة التحكم — Luxury GB Auto</span>
            </span>
            <h1 className="text-3xl font-bold text-[#0A0A0A] mt-1">نظرة عامة على عمليات المعرض</h1>
          </div>
          <Button onClick={() => void loadOverview()} variant="secondary" disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>تحديث البيانات</span>
          </Button>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-28 rounded-xl bg-white border border-[#E4E4E1] animate-pulse" />
            ))}
          </div>
        ) : data ? (
          <>
            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2">
                <CarFront className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                <p className="text-xs text-[#71717A]">إجمالي السيارات</p>
                <p className="text-2xl font-bold tabular-nums">{data.vehicles.total}</p>
                <p className="text-[11px] text-[#52525B]">
                  {data.vehicles.newCount} جديدة • {data.vehicles.usedCount} مستعملة
                </p>
              </div>
              <div className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2">
                <Users className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                <p className="text-xs text-[#71717A]">العملاء المسجلون</p>
                <p className="text-2xl font-bold tabular-nums">{data.customersCount}</p>
                <p className="text-[11px] text-[#52525B]">حسابات فعالة</p>
              </div>
              <div className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2">
                <CalendarCheck className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                <p className="text-xs text-[#71717A]">المواعيد</p>
                <p className="text-2xl font-bold tabular-nums">{data.appointments.total}</p>
                <p className="text-[11px] text-[#9A7835] font-semibold">
                  {data.appointments.pending} قيد التأكيد
                </p>
              </div>
              <div className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2">
                <MessageSquareText className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                <p className="text-xs text-[#71717A]">الاستفسارات</p>
                <p className="text-2xl font-bold tabular-nums">{data.inquiries.total}</p>
                <p className="text-[11px] text-[#52525B]">{data.inquiries.newCount} جديدة</p>
              </div>
              <div className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-2">
                <Calculator className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                <p className="text-xs text-[#71717A]">طلبات التقسيط</p>
                <p className="text-2xl font-bold tabular-nums">{data.installmentQuotes.total}</p>
                <p className="text-[11px] text-[#52525B]">
                  {data.installmentQuotes.newCount} جديدة
                </p>
              </div>
            </div>

            {/* Recent Appointments */}
            <section className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-4">
              <h2 className="text-xl font-bold text-[#0A0A0A]">أحدث طلبات المعاينة والتعاقد</h2>
              {data.recentAppointments.length === 0 ? (
                <EmptyState title="لا توجد مواعيد مسجلة بعد" description="ستظهر طلبات العملاء هنا بمجرد إرسالها." />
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
                          <td className="py-3 px-2 text-xs tabular-nums" dir="ltr">{apt.referenceId}</td>
                          <td className="py-3 px-2">
                            <p className="font-semibold text-[#0A0A0A]">{apt.customerName}</p>
                            <p className="text-xs text-[#71717A] tabular-nums" dir="ltr">{apt.customerPhone}</p>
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
                                void handleStatusChange(
                                  apt.referenceId,
                                  e.target.value as 'pending_confirmation' | 'confirmed' | 'completed' | 'cancelled'
                                )
                              }
                              className="rounded-lg border border-[#D4D4D0] bg-[#F7F7F5] px-2.5 py-1.5 text-xs font-semibold text-[#0A0A0A]"
                            >
                              {STATUS_OPTIONS.map((opt) => (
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
                <h2 className="text-lg font-bold text-[#0A0A0A]">أحدث الاستفسارات</h2>
                {data.recentInquiries.length === 0 ? (
                  <p className="text-sm text-[#71717A]">لا توجد استفسارات حالياً.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.recentInquiries.map((inq) => (
                      <li key={inq.referenceId} className="rounded-lg border border-[#EFEFED] bg-[#F7F7F5] p-4 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#0A0A0A]">{inq.customerName}</span>
                          <span className="text-[#71717A] tabular-nums" dir="ltr">{inq.customerPhone}</span>
                        </div>
                        <p className="text-xs text-[#52525B] line-clamp-2">{inq.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#0A0A0A]">أحدث طلبات التقسيط</h2>
                {data.recentQuotes.length === 0 ? (
                  <p className="text-sm text-[#71717A]">لا توجد طلبات تقسيط حالياً.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.recentQuotes.map((q) => (
                      <li key={q.referenceId} className="rounded-lg border border-[#EFEFED] bg-[#F7F7F5] p-4 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#0A0A0A]">{q.vehicleTitle}</span>
                          <span className="text-[#9A7835] font-semibold tabular-nums">
                            {formatPriceEGP(q.monthlyInstallmentEGP)} / شهر
                          </span>
                        </div>
                        <p className="text-xs text-[#52525B]">
                          {q.customerName} • مقدم {formatPriceEGP(q.downPaymentEGP)} • {q.months} شهراً
                        </p>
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
  );
}
