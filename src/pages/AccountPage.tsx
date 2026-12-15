import { useEffect, useState } from 'react';
import { CalendarCheck, FileSignature, Info, LogOut, Mail, Phone, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/StateViews';
import { useAuth } from '../context/AuthContext';
import {
  fetchMyAppointmentsWithApi,
  getAppointmentsForUser,
} from '../services/appointmentService';
import type { AppointmentRecord } from '../types/booking';

export function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    user ? getAppointmentsForUser(user.email, user.phone) : []
  );

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchMyAppointmentsWithApi(user.email, user.phone).then((rows) => {
      if (active) setAppointments(rows);
    });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Profile Header (Jet-Black Contrast Card) */}
        <div className="rounded-xl border border-black bg-[#080808] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-xl bg-white/10 border border-[#C5A059]/45 flex items-center justify-center text-[#C5A059] shrink-0">
              <User className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#C5A059]">
                {user.isSimulated ? 'حساب عميل (محلي)' : 'حساب عميل موثّق — Luxury GB Auto'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">{user.fullName}</h1>
              <div className="mt-2 flex flex-wrap gap-4 text-xs sm:text-sm text-[#A1A1AA]">
                <span className="inline-flex items-center gap-1.5" dir="ltr">
                  <Mail className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <span>{user.email}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums" dir="ltr">
                  <Phone className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <span>{user.phone}</span>
                </span>
              </div>
            </div>
          </div>

          <Button onClick={handleLogout} variant="secondary-light">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>تسجيل الخروج</span>
          </Button>
        </div>

        <div className="rounded-xl border border-[#E4E4E1] bg-white p-4 flex items-start gap-3 text-xs text-[#52525B]">
          <Info className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              {user.isSimulated
                ? 'هذه الصفحة تعرض الجلسة المحلية وسجل الحجوزات المخزنة على هذا المتصفح.'
                : 'بيانات حسابك وحجوزات المعاينة والعقود مرتبطة مباشرة بقاعدة بيانات خادم Luxury GB Auto.'}
            </p>
        </div>

        {/* Appointment Requests History */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0A0A0A] tabular-nums">
                طلبات المعاينة ومواعيد التعاقد ({appointments.length})
              </h2>
              <p className="text-xs sm:text-sm text-[#52525B] mt-1">
                الطلبات المسجلة عبر المتصفح ومرتبطة بسيارات المعرض.
              </p>
            </div>
            <div className="flex gap-2.5">
              <Button to="/booking/inspection" variant="primary">
                <span>حجز معاينة جديدة</span>
              </Button>
            </div>
          </div>

          {appointments.length === 0 ? (
            <EmptyState
              title="لا توجد حجوزات مسجلة حتى الآن"
              description="تصفح السيارات المتاحة واختر حجز معاينة أو موعد تعاقد ليظهر طلبك هنا."
              actionLabel="تصفح السيارات"
              actionTo="/new-cars"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {appointments.map((apt) => (
                <article
                  key={apt.referenceId}
                  className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0A0A0A] text-white border border-[#C5A059]/45 px-3 py-1 text-xs font-semibold">
                      {apt.purpose === 'inspection' ? (
                        <CalendarCheck className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                      ) : (
                        <FileSignature className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                      )}
                      <span>
                        {apt.purpose === 'inspection' ? 'طلب معاينة' : 'موعد عقد وشراء'}
                      </span>
                    </span>
                    <span className="text-xs text-[#71717A] tabular-nums" dir="ltr">
                      {apt.referenceId}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#0A0A0A]">
                      <Link
                        to={`/vehicles/${apt.vehicleId}`}
                        className="hover:text-[#9A7835] transition-colors"
                      >
                        {apt.vehicleTitle}
                      </Link>
                    </h3>
                    {apt.variantName && (
                      <p className="text-xs text-[#52525B] mt-0.5">الفئة: {apt.variantName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs border-t border-[#EFEFED] pt-3 text-[#71717A]">
                    <div>
                      <span className="block text-[11px]">الفرع</span>
                      <span className="text-[#0A0A0A] font-medium">{apt.branchNameAr}</span>
                    </div>
                    <div>
                      <span className="block text-[11px]">الموعد المفضل</span>
                      <span className="text-[#0A0A0A] font-medium tabular-nums">
                        {apt.preferredDate} ({apt.preferredTime})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-[#EFEFED]">
                    <span className="text-[#9A7835] font-medium">قيد التأكيد الهاتفي (محاكى)</span>
                    <Link
                      to={`/vehicles/${apt.vehicleId}`}
                      className="text-[#0A0A0A] font-semibold hover:underline"
                    >
                      عرض السيارة
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
