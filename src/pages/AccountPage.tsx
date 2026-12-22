import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  CalendarCheck,
  CheckCircle2,
  FileSignature,
  Heart,
  Info,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Phone,
  Save,
  User,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/FormControls';
import { EmptyState } from '../components/ui/StateViews';
import { VehicleCard } from '../components/vehicles/VehicleCard';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import {
  cancelAppointmentWithApi,
  fetchMyAppointmentsWithApi,
  getAppointmentsForUser,
} from '../services/appointmentService';
import {
  fetchMyInstallmentQuotesWithApi,
  getLocalInstallmentQuotes,
  type InstallmentQuoteRecord,
  type InstallmentQuoteStatus,
} from '../services/installmentService';
import { fetchVehiclesFromApi, getAllVehicles } from '../services/vehicleService';
import type { AppointmentRecord } from '../types/booking';
import type { VehicleRecord } from '../types/vehicle';
import { formatPriceEGP } from '../utils/formatters';
import { FINANCING_PROGRAMS } from '../utils/installmentCalculator';

const STATUS_META: Record<
  AppointmentRecord['status'],
  { label: string; className: string }
> = {
  pending_confirmation: {
    label: 'قيد التأكيد الهاتفي',
    className: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  confirmed: {
    label: 'مؤكد',
    className: 'text-[#0F5132] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  completed: {
    label: 'مكتمل',
    className: 'text-[#0A0A0A] bg-[#F4F4F2] border-[#D4D4D0]',
  },
  cancelled: {
    label: 'ملغي',
    className: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FCA5A5]',
  },
};

const QUOTE_STATUS_META: Record<
  InstallmentQuoteStatus,
  { label: string; className: string }
> = {
  new: {
    label: 'طلب جديد',
    className: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  reviewing: {
    label: 'قيد المراجعة التمويلية',
    className: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]',
  },
  approved: {
    label: 'موافقة مبدئية',
    className: 'text-[#0F5132] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  closed: {
    label: 'مغلق',
    className: 'text-[#52525B] bg-[#F4F4F2] border-[#D4D4D0]',
  },
};

export function AccountPage() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const { favoriteIds } = useFavorites();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    user ? getAppointmentsForUser(user.email, user.phone) : []
  );
  const [quotes, setQuotes] = useState<InstallmentQuoteRecord[]>(() => getLocalInstallmentQuotes());
  const [catalogVehicles, setCatalogVehicles] = useState<VehicleRecord[]>(() => getAllVehicles());
  const [cancellingRef, setCancellingRef] = useState<string | null>(null);
  const [aptFeedback, setAptFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone);
    let active = true;
    fetchMyAppointmentsWithApi(user.email, user.phone).then((rows) => {
      if (active) setAppointments(rows);
    });
    fetchMyInstallmentQuotesWithApi().then((rows) => {
      if (active) setQuotes(rows);
    });
    fetchVehiclesFromApi().then((items) => {
      if (active && items.length > 0) setCatalogVehicles(items);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const savedVehicles = useMemo(() => {
    if (favoriteIds.length === 0) return [];
    return favoriteIds
      .map((id) => catalogVehicles.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
  }, [favoriteIds, catalogVehicles]);

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const handleCancelAppointment = async (referenceId: string) => {
    setCancellingRef(referenceId);
    setAptFeedback(null);
    try {
      const updated = await cancelAppointmentWithApi(referenceId);
      setAppointments((prev) =>
        prev.map((item) => (item.referenceId === referenceId ? updated : item))
      );
      setAptFeedback({ type: 'ok', text: `تم إلغاء الموعد رقم ${referenceId} بنجاح.` });
    } catch (err) {
      setAptFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر إلغاء الموعد حالياً.',
      });
    } finally {
      setCancellingRef(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileFeedback(null);
    const res = await updateProfile({ fullName, phone });
    setProfileSaving(false);
    if (res.ok) {
      setProfileFeedback({ type: 'ok', text: 'تم تحديث بيانات حسابك بنجاح.' });
    } else {
      setProfileFeedback({ type: 'error', text: res.error ?? 'تعذر تحديث البيانات.' });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);
    if (newPassword !== confirmNewPassword) {
      setPasswordFeedback({ type: 'error', text: 'كلمتا المرور الجديدتان غير متطابقتين.' });
      return;
    }
    setPasswordSaving(true);
    const res = await changePassword({ currentPassword, newPassword });
    setPasswordSaving(false);
    if (res.ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordFeedback({ type: 'ok', text: 'تم تغيير كلمة المرور بنجاح.' });
    } else {
      setPasswordFeedback({ type: 'error', text: res.error ?? 'تعذر تغيير كلمة المرور.' });
    }
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Profile Header (Jet-Black Contrast Card) */}
        <div className="rounded-xl border border-black bg-[#080808] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-xl bg-white/10 border border-[#C5A059]/45 flex items-center justify-center text-[#C5A059] shrink-0">
              <User className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#C5A059]">
                {user.role === 'admin'
                  ? 'حساب إدارة المعرض — Luxury GB Auto'
                  : user.isSimulated
                  ? 'حساب عميل (محلي)'
                  : 'حساب عميل موثّق — Luxury GB Auto'}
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

          <div className="flex flex-wrap gap-2.5">
            {user.role === 'admin' && (
              <Button to="/admin" variant="primary-light">
                <LayoutDashboard className="h-4 w-4 text-[#9A7835]" aria-hidden="true" />
                <span>لوحة الإدارة</span>
              </Button>
            )}
            <Button onClick={handleLogout} variant="secondary-light">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>تسجيل الخروج</span>
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E4E1] bg-white p-4 flex items-start gap-3 text-xs text-[#52525B]">
          <Info className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            {user.isSimulated
              ? 'هذه الصفحة تعرض الجلسة المحلية وسجل الحجوزات والمفضلة المحفوظة على هذا المتصفح.'
              : 'بيانات حسابك وحجوزات المعاينة والعقود والسيارات المفضلة متزامنة مباشرة مع خادم Luxury GB Auto.'}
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
                تابع حالة حجوزاتك أو ألغِ المواعيد التي لم تعد بحاجة إليها.
              </p>
            </div>
            <div className="flex gap-2.5">
              <Button to="/booking/inspection" variant="primary">
                <span>حجز معاينة جديدة</span>
              </Button>
            </div>
          </div>

          {aptFeedback && (
            <div
              role="status"
              className={`rounded-lg border px-4 py-3 text-sm flex items-center gap-2 ${
                aptFeedback.type === 'ok'
                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#0F5132]'
                  : 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]'
              }`}
            >
              {aptFeedback.type === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{aptFeedback.text}</span>
            </div>
          )}

          {appointments.length === 0 ? (
            <EmptyState
              title="لا توجد حجوزات مسجلة حتى الآن"
              description="تصفح السيارات المتاحة واختر حجز معاينة أو موعد تعاقد ليظهر طلبك هنا."
              actionLabel="تصفح السيارات"
              actionTo="/new-cars"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {appointments.map((apt) => {
                const statusInfo = STATUS_META[apt.status] ?? STATUS_META.pending_confirmation;
                const canCancel = apt.status === 'pending_confirmation' || apt.status === 'confirmed';
                return (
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

                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2 border-t border-[#EFEFED]">
                      <span
                        className={`inline-flex items-center rounded-md border px-2.5 py-1 font-semibold ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                      <div className="flex items-center gap-3">
                        {canCancel && (
                          <button
                            type="button"
                            disabled={cancellingRef === apt.referenceId}
                            onClick={() => void handleCancelAppointment(apt.referenceId)}
                            className="text-[#B91C1C] font-semibold hover:underline cursor-pointer disabled:opacity-50"
                          >
                            {cancellingRef === apt.referenceId ? 'جاري الإلغاء...' : 'إلغاء الموعد'}
                          </button>
                        )}
                        <Link
                          to={`/vehicles/${apt.vehicleId}`}
                          className="text-[#0A0A0A] font-semibold hover:underline"
                        >
                          عرض السيارة
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Saved Installment Quotes */}
        <section className="space-y-6 pt-6 border-t border-[#E4E4E1]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Calculator className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
              <h2 className="text-xl sm:text-2xl font-bold text-[#0A0A0A] tabular-nums">
                طلبات التقسيط المحفوظة ({quotes.length})
              </h2>
            </div>
            <Link to="/new-cars" className="text-sm font-semibold text-[#9A7835] hover:underline">
              احسب تقسيط سيارة أخرى
            </Link>
          </div>

          {quotes.length === 0 ? (
            <EmptyState
              title="لا توجد طلبات تقسيط محفوظة حتى الآن"
              description="استخدم حاسبة التقسيط في صفحة أي سيارة وأرسل طلب عرض تمويلي رسمي لمتابعة حالته هنا."
              actionLabel="تصفح السيارات المتاحة"
              actionTo="/new-cars"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {quotes.map((quote) => {
                const statusInfo = QUOTE_STATUS_META[quote.status] ?? QUOTE_STATUS_META.new;
                const programName =
                  FINANCING_PROGRAMS.find((p) => p.id === quote.programId)?.nameAr ?? quote.programId;
                return (
                  <article
                    key={quote.referenceId}
                    className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                      <span className="text-xs text-[#71717A] tabular-nums" dir="ltr">
                        {quote.referenceId}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#0A0A0A]">
                        <Link
                          to={`/vehicles/${quote.vehicleId}`}
                          className="hover:text-[#9A7835] transition-colors"
                        >
                          {quote.vehicleTitle}
                        </Link>
                      </h3>
                      {quote.variantName && (
                        <p className="text-xs text-[#52525B] mt-0.5">الفئة: {quote.variantName}</p>
                      )}
                    </div>

                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs border-t border-[#EFEFED] pt-3 text-[#71717A]">
                      <div>
                        <dt className="text-[11px]">القسط الشهري</dt>
                        <dd className="text-[#9A7835] font-bold tabular-nums mt-0.5">
                          {formatPriceEGP(quote.monthlyInstallmentEGP)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px]">المقدم ({quote.downPaymentPercent}%)</dt>
                        <dd className="text-[#0A0A0A] font-semibold tabular-nums mt-0.5">
                          {formatPriceEGP(quote.downPaymentEGP)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px]">المدة والبرنامج</dt>
                        <dd className="text-[#0A0A0A] font-medium mt-0.5 tabular-nums">
                          {quote.months} شهراً • {programName}
                        </dd>
                      </div>
                    </dl>

                    {quote.notes && (
                      <p className="text-xs text-[#52525B] bg-[#F7F7F5] rounded-lg px-3 py-2 border border-[#EFEFED]">
                        {quote.notes}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Saved Favorites */}
        <section className="space-y-6 pt-6 border-t border-[#E4E4E1]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Heart className="h-5 w-5 text-[#C5A059] fill-[#C5A059]" aria-hidden="true" />
              <h2 className="text-xl sm:text-2xl font-bold text-[#0A0A0A] tabular-nums">
                السيارات المحفوظة في المفضلة ({savedVehicles.length})
              </h2>
            </div>
            <Link to="/new-cars" className="text-sm font-semibold text-[#9A7835] hover:underline">
              استكشف المزيد
            </Link>
          </div>

          {savedVehicles.length === 0 ? (
            <EmptyState
              title="قائمة المفضلة فارغة حالياً"
              description="اضغط على أيقونة القلب بجانب أي سيارة لحفظها والعودة إليها بسرعة في أي وقت."
              actionLabel="تصفح السيارات الجديدة"
              actionTo="/new-cars"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedVehicles.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          )}
        </section>

        {/* Profile & Security Forms */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6 border-t border-[#E4E4E1]">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#0A0A0A]">تعديل البيانات الشخصية</h2>
            </div>

            {profileFeedback && (
              <div
                role="status"
                className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                  profileFeedback.type === 'ok'
                    ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#0F5132]'
                    : 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                {profileFeedback.text}
              </div>
            )}

            <TextField
              label="الاسم الكامل"
              name="profileFullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <TextField
              label="رقم الهاتف"
              name="profilePhone"
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <Button type="submit" variant="primary" disabled={profileSaving} className="w-full">
              <Save className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
              <span>{profileSaving ? 'جاري الحفظ...' : 'حفظ التعديلات'}</span>
            </Button>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#0A0A0A]">تغيير كلمة المرور</h2>
            </div>

            {passwordFeedback && (
              <div
                role="status"
                className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                  passwordFeedback.type === 'ok'
                    ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#0F5132]'
                    : 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                {passwordFeedback.text}
              </div>
            )}

            <TextField
              label="كلمة المرور الحالية"
              name="currentPassword"
              type="password"
              dir="ltr"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <TextField
              label="كلمة المرور الجديدة"
              name="newPassword"
              type="password"
              dir="ltr"
              hint="6 أحرف على الأقل"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <TextField
              label="تأكيد كلمة المرور الجديدة"
              name="confirmNewPassword"
              type="password"
              dir="ltr"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />

            <Button type="submit" variant="secondary" disabled={passwordSaving} className="w-full">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>{passwordSaving ? 'جاري التحديث...' : 'تحديث كلمة المرور'}</span>
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
