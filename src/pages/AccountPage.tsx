import { CalendarCheck, FileSignature, Info, LogOut, Mail, Phone, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/StateViews';
import { useAuth } from '../context/AuthContext';
import { getAppointmentsForUser } from '../services/appointmentService';

export function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const appointments = getAppointmentsForUser(user.email, user.phone);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="bg-[#0E0E10] text-[#F4F3EF] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Profile Header */}
        <div className="rounded-3xl border border-[#D4BD82]/30 bg-[#141418] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-[#D4BD82]/15 border border-[#D4BD82]/40 flex items-center justify-center text-[#D4BD82] shrink-0">
              <User className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#D4BD82]">حساب عميل (محاكى محلياً)</span>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F3EF] mt-0.5">
                {user.fullName}
              </h1>
              <div className="mt-2 flex flex-wrap gap-4 text-xs sm:text-sm text-[#B8B4AA]">
                <span className="inline-flex items-center gap-1.5" dir="ltr">
                  <Mail className="h-4 w-4 text-[#D4BD82]" aria-hidden="true" />
                  <span>{user.email}</span>
                </span>
                <span className="inline-flex items-center gap-1.5" dir="ltr">
                  <Phone className="h-4 w-4 text-[#D4BD82]" aria-hidden="true" />
                  <span>{user.phone}</span>
                </span>
              </div>
            </div>
          </div>

          <Button onClick={handleLogout} variant="secondary">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>تسجيل الخروج</span>
          </Button>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#16161B] p-4 flex items-start gap-3 text-xs text-[#B8B4AA]">
          <Info className="h-4 w-4 text-[#D4BD82] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            هذه الصفحة تعرض جلسة مستخدم محاكاة وسجل الطلبات المسجلة محلياً على هذا المتصفح فقط دون
            اتصال بخادم خارجي.
          </p>
        </div>

        {/* Appointment Requests History */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F4F3EF]">
                طلبات المعاينة ومواعيد التعاقد ({appointments.length})
              </h2>
              <p className="text-xs sm:text-sm text-[#B8B4AA] mt-1">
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
                  className="rounded-2xl border border-white/10 bg-[#15151A] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4BD82]/15 border border-[#D4BD82]/35 px-3 py-1 text-xs font-semibold text-[#D4BD82]">
                      {apt.purpose === 'inspection' ? (
                        <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <FileSignature className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {apt.purpose === 'inspection' ? 'طلب معاينة' : 'موعد عقد وشراء'}
                      </span>
                    </span>
                    <span className="text-xs text-[#B8B4AA]" dir="ltr">
                      {apt.referenceId}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#F4F3EF]">
                      <Link
                        to={`/vehicles/${apt.vehicleId}`}
                        className="hover:text-[#D4BD82] transition-colors"
                      >
                        {apt.vehicleTitle}
                      </Link>
                    </h3>
                    {apt.variantName && (
                      <p className="text-xs text-[#B8B4AA] mt-0.5">الفئة: {apt.variantName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs border-t border-white/10 pt-3 text-[#B8B4AA]">
                    <div>
                      <span className="block text-[11px]">الفرع</span>
                      <span className="text-[#F4F3EF] font-medium">{apt.branchNameAr}</span>
                    </div>
                    <div>
                      <span className="block text-[11px]">الموعد المفضل</span>
                      <span className="text-[#F4F3EF] font-medium">
                        {apt.preferredDate} ({apt.preferredTime})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                    <span className="text-[#E7D5A3]">قيد التأكيد الهاتفي (محاكى)</span>
                    <Link
                      to={`/vehicles/${apt.vehicleId}`}
                      className="text-[#D4BD82] font-semibold hover:underline"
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
