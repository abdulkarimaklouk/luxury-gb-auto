import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  FileSignature,
  Info,
  MapPin,
  MessageCircle,
  Pencil,
} from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { DEALERSHIP_CONFIG } from '../../config/dealership';
import {
  fetchSlotAvailabilityWithApi,
  getExternalBookingDestination,
  submitAppointmentWithApi,
  validateAppointmentForm,
  type AppointmentFormErrors,
  type SlotAvailabilityItem,
} from '../../services/appointmentService';
import { getAllVehicles, getVehicleById } from '../../services/vehicleService';
import {
  SUGGESTED_TIME_WINDOWS,
  type AppointmentPurpose,
  type AppointmentRecord,
  type AppointmentTimeSlot,
} from '../../types/booking';
import { formatPriceEGP } from '../../utils/formatters';
import { buildBookingSummaryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { Button } from '../ui/Button';
import { SelectField, TextareaField, TextField } from '../ui/FormControls';

interface BookingFlowProps {
  purpose: AppointmentPurpose;
  defaultCustomerName?: string;
  defaultCustomerPhone?: string;
  defaultCustomerEmail?: string;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BookingFlow({
  purpose,
  defaultCustomerName = '',
  defaultCustomerPhone = '',
  defaultCustomerEmail = '',
}: BookingFlowProps) {
  const { vehicleId: routeVehicleId } = useParams<{ vehicleId?: string }>();
  const [searchParams] = useSearchParams();
  const variantParam = searchParams.get('variant') ?? '';
  const paymentParam = searchParams.get('payment') ?? '';
  const downPaymentParam = searchParams.get('downPayment');
  const downPercentParam = searchParams.get('downPercent');
  const monthsParam = searchParams.get('months');
  const monthlyParam = searchParams.get('monthly');
  const programParam = searchParams.get('program');

  const prefilledInstallmentNote =
    paymentParam === 'installment' && downPaymentParam && monthsParam && monthlyParam
      ? `خطة التقسيط المختارة: مقدم ${formatPriceEGP(Number(downPaymentParam))} (${
          downPercentParam ?? ''
        }%) — مدة ${monthsParam} شهراً — قسط شهري تقديري ${formatPriceEGP(
          Number(monthlyParam)
        )}${programParam ? ` — البرنامج: ${programParam}` : ''}`
      : '';

  const allVehicles = getAllVehicles();
  const headingId = useId();

  const [selectedVehicleId, setSelectedVehicleId] = useState(
    routeVehicleId && getVehicleById(routeVehicleId) ? routeVehicleId : allVehicles[0]?.id ?? ''
  );
  const [branchId, setBranchId] = useState<'ismailia' | 'nasr-city'>('ismailia');
  const [preferredDate, setPreferredDate] = useState(getTodayIso());
  const [preferredTime, setPreferredTime] = useState<AppointmentTimeSlot>(
    SUGGESTED_TIME_WINDOWS[1]
  );
  const [customerName, setCustomerName] = useState(defaultCustomerName);
  const [customerPhone, setCustomerPhone] = useState(defaultCustomerPhone);
  const [purchasePreference, setPurchasePreference] = useState<'cash' | 'installment' | 'discuss'>(
    paymentParam === 'installment' ? 'installment' : 'cash'
  );
  const [notes, setNotes] = useState(prefilledInstallmentNote);

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<AppointmentFormErrors>({});
  const [step, setStep] = useState<'form' | 'review' | 'confirmed'>('form');
  const [confirmedRecord, setConfirmedRecord] = useState<AppointmentRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [slotAvailability, setSlotAvailability] = useState<SlotAvailabilityItem[] | null>(null);

  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) return;
    let active = true;
    fetchSlotAvailabilityWithApi(branchId, preferredDate).then((slots) => {
      if (active) setSlotAvailability(slots);
    });
    return () => {
      active = false;
    };
  }, [branchId, preferredDate]);

  const vehicleSelectRef = useRef<HTMLSelectElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const selectedVehicle = getVehicleById(selectedVehicleId) ?? allVehicles[0];
  const selectedBranch =
    DEALERSHIP_CONFIG.branches.find((b) => b.id === branchId) ?? DEALERSHIP_CONFIG.branches[0];

  const vehicleTitle = selectedVehicle
    ? `${selectedVehicle.brand} ${selectedVehicle.model} ${selectedVehicle.year}`
    : 'سيارة مختارة';
  const matchedVariant =
    selectedVehicle?.variants?.find((v) => v.nameAr === variantParam) ?? null;
  const effectivePriceEGP =
    matchedVariant?.officialPriceEGP ?? selectedVehicle?.priceEGP ?? null;
  const vehiclePriceDisplay = effectivePriceEGP
    ? formatPriceEGP(effectivePriceEGP)
    : 'السعر عند الاستفسار';

  const externalUrl = getExternalBookingDestination();
  const isInspection = purpose === 'inspection';

  const runValidation = () =>
    validateAppointmentForm({
      vehicleId: selectedVehicleId,
      branchId,
      preferredDate,
      preferredTime,
      customerName,
      customerPhone,
    });

  const handleFieldBlur = (field: keyof AppointmentFormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = runValidation();
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const clearFieldError = (field: keyof AppointmentFormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleGoToReview = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = runValidation();
    setErrors(validationErrors);
    setTouched({
      vehicleId: true,
      preferredDate: true,
      customerName: true,
      customerPhone: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      if (validationErrors.vehicleId) vehicleSelectRef.current?.focus();
      else if (validationErrors.preferredDate) dateInputRef.current?.focus();
      else if (validationErrors.customerName) nameInputRef.current?.focus();
      else if (validationErrors.customerPhone) phoneInputRef.current?.focus();
      return;
    }

    setStep('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const record = await submitAppointmentWithApi({
        purpose,
        vehicleId: selectedVehicleId,
        vehicleTitle,
        vehiclePriceDisplay,
        variantName: variantParam || selectedVehicle?.trim,
        branchId,
        branchNameAr: selectedBranch.nameAr,
        preferredDate,
        preferredTime,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: defaultCustomerEmail || undefined,
        purchasePreference: purpose === 'contract' ? purchasePreference : undefined,
        notes: notes.trim() || undefined,
      });
      setConfirmedRecord(record);
      setStep('confirmed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'تعذر حفظ الموعد حالياً.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      {/* Jet-Black Architectural Banner */}
      <section className="bg-[#080808] text-white border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#C5A059]/45 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-white">
            {isInspection ? (
              <CalendarCheck className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
            ) : (
              <FileSignature className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
            )}
            <span>
              {isInspection
                ? 'حجز معاينة سيارة — Inspection Appointment'
                : 'حجز موعد للعقد ومناقشة الشراء — Contract Discussion'}
            </span>
          </div>
          <h1 id={headingId} className="text-2xl sm:text-4xl font-bold text-white">
            {isInspection ? 'احجز موعد معاينة للسيارة' : 'احجز موعداً لإجراءات العقد والشراء'}
          </h1>
          <p className="text-sm sm:text-base text-[#A1A1AA] max-w-2xl">
            {isInspection
              ? 'اختر الفرع والتاريخ والفترة الزمنية المناسبة لمعاينة السيارة ميدانياً ومراجعة حالتها مع فريق المعرض.'
              : 'خصص موعداً مستقلاً مع مسؤول المبيعات لمناقشة بنود التعاقد وإتمام خطوات شراء السيارة المختارة.'}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        {/* Step Indicator */}
        <nav aria-label="خطوات الحجز">
          <ol className="flex flex-wrap items-center gap-3 text-xs sm:text-sm list-none m-0 p-0">
            <li
              aria-current={step === 'form' ? 'step' : undefined}
              className={`px-4 py-2 rounded-lg border ${
                step === 'form'
                  ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white font-semibold border-b-2 border-b-[#C5A059]'
                  : 'border-[#E4E4E1] bg-white text-[#71717A]'
              }`}
            >
              1. تفاصيل الموعد والبيانات
            </li>
            <li
              aria-current={step === 'review' ? 'step' : undefined}
              className={`px-4 py-2 rounded-lg border ${
                step === 'review'
                  ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white font-semibold border-b-2 border-b-[#C5A059]'
                  : 'border-[#E4E4E1] bg-white text-[#71717A]'
              }`}
            >
              2. مراجعة الطلب
            </li>
            <li
              aria-current={step === 'confirmed' ? 'step' : undefined}
              className={`px-4 py-2 rounded-lg border ${
                step === 'confirmed'
                  ? 'border-[#0F5132] bg-[#0F5132] text-white font-semibold'
                  : 'border-[#E4E4E1] bg-white text-[#71717A]'
              }`}
            >
              3. إرسال الطلب والخطوة التالية
            </li>
          </ol>
        </nav>

        {step === 'confirmed' && confirmedRecord ? (
          <div className="rounded-xl border border-[#E4E4E1] border-t-4 border-t-[#C5A059] bg-white p-6 sm:p-10 space-y-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="h-14 w-14 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center text-[#0F5132] shrink-0">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <div>
                <span className="text-xs font-semibold text-[#0F5132]">
                  {confirmedRecord.isSimulated
                    ? 'تم تسجيل طلب الحجز بنجاح (وضع محلي)'
                    : 'تم حفظ طلب الحجز في خادم Luxury GB Auto بنجاح'}
                </span>
                <h2 className="text-2xl font-bold text-[#0A0A0A] mt-1">
                  رقم المرجع:{' '}
                  <span dir="ltr" className="text-[#9A7835] tabular-nums">
                    {confirmedRecord.referenceId}
                  </span>
                </h2>
              </div>
            </div>

            <div className="rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-5 text-xs sm:text-sm text-[#52525B] flex items-start gap-3">
              <Info className="h-5 w-5 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                {confirmedRecord.isSimulated
                  ? 'هذا الطلب محفوظ محلياً على هذا المتصفح لتعذر الاتصال بالخادم حالياً.'
                  : 'تم حفظ طلبك بنجاح في نظام Luxury GB Auto وهو قيد المراجعة من فريق المبيعات.'}{' '}
                لتأكيد الموعد مباشرة، يمكنك إرسال ملخص الطلب عبر واتساب أو الاتصال على{' '}
                <span dir="ltr">{DEALERSHIP_CONFIG.phones[0]}</span>.
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                <dt className="text-xs text-[#71717A]">نوع الموعد</dt>
                <dd className="mt-1 font-semibold text-[#0A0A0A]">
                  {isInspection ? 'معاينة سيارة' : 'موعد عقد ومناقشة شراء'}
                </dd>
              </div>
              <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                <dt className="text-xs text-[#71717A]">السيارة المرتبطة</dt>
                <dd className="mt-1 font-semibold text-[#0A0A0A]">{confirmedRecord.vehicleTitle}</dd>
              </div>
              <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                <dt className="text-xs text-[#71717A]">الفرع المختار</dt>
                <dd className="mt-1 font-semibold text-[#0A0A0A]">{confirmedRecord.branchNameAr}</dd>
              </div>
              <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                <dt className="text-xs text-[#71717A]">التاريخ والوقت المفضل</dt>
                <dd className="mt-1 font-semibold text-[#0A0A0A] tabular-nums">
                  {confirmedRecord.preferredDate} • {confirmedRecord.preferredTime}
                </dd>
              </div>
              <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                <dt className="text-xs text-[#71717A]">اسم العميل</dt>
                <dd className="mt-1 font-semibold text-[#0A0A0A]">{confirmedRecord.customerName}</dd>
              </div>
              <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                <dt className="text-xs text-[#71717A]">رقم الهاتف</dt>
                <dd className="mt-1 font-semibold text-[#0A0A0A] tabular-nums" dir="ltr">
                  {confirmedRecord.customerPhone}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                href={buildWhatsAppUrl(buildBookingSummaryMessage(confirmedRecord))}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
                size="lg"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>تأكيد الموعد عبر واتساب</span>
              </Button>
              <Button to={`/vehicles/${confirmedRecord.vehicleId}`} variant="primary" size="lg">
                <span>العودة لصفحة السيارة</span>
              </Button>
              <Button to="/account" variant="secondary" size="lg">
                <span>عرض حجوزاتي في الحساب</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Form or Review Step */}
            <div className="lg:col-span-8">
              {step === 'form' ? (
                <form
                  aria-labelledby={headingId}
                  onSubmit={handleGoToReview}
                  noValidate
                  className="rounded-xl border border-[#E4E4E1] bg-white p-6 sm:p-8 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
                >
                  <SelectField
                    ref={vehicleSelectRef}
                    label="السيارة المرتبطة بالموعد"
                    name="vehicleId"
                    value={selectedVehicleId}
                    error={touched.vehicleId ? errors.vehicleId : undefined}
                    required
                    onChange={(e) => {
                      setSelectedVehicleId(e.target.value);
                      clearFieldError('vehicleId');
                    }}
                  >
                    {allVehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.condition === 'new' ? '[زيرو]' : '[مستعملة]'} {v.brand} {v.model}{' '}
                        {v.year} — {formatPriceEGP(v.priceEGP)}
                      </option>
                    ))}
                  </SelectField>

                  {/* Branch Radio Cards */}
                  <fieldset className="space-y-2.5">
                    <legend className="text-sm font-medium text-[#0A0A0A]">
                      اختر الفرع المفضل <span className="text-[#C5A059]">*</span>
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {DEALERSHIP_CONFIG.branches.map((branch) => {
                        const checked = branchId === branch.id;
                        return (
                          <label
                            key={branch.id}
                            className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#0A0A0A] bg-[#FAF8F2] ring-1 ring-[#C5A059]'
                                : 'border-[#E4E4E1] bg-white hover:border-[#0A0A0A]/45'
                            }`}
                          >
                            <input
                              type="radio"
                              name="branchId"
                              value={branch.id}
                              checked={checked}
                              onChange={() => setBranchId(branch.id)}
                              className="mt-1 accent-[#0A0A0A]"
                            />
                            <div>
                              <span className="font-semibold text-sm text-[#0A0A0A] flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                                <span>{branch.nameAr}</span>
                              </span>
                              <span className="block text-xs text-[#52525B] mt-1">
                                {branch.regionAr}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Date & Time */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <TextField
                      ref={dateInputRef}
                      label="التاريخ المفضل"
                      name="preferredDate"
                      type="date"
                      min={getTodayIso()}
                      value={preferredDate}
                      error={touched.preferredDate ? errors.preferredDate : undefined}
                      required
                      onBlur={() => handleFieldBlur('preferredDate')}
                      onChange={(e) => {
                        setPreferredDate(e.target.value);
                        clearFieldError('preferredDate');
                      }}
                    />

                    <fieldset className="space-y-2">
                      <legend className="text-sm font-medium text-[#0A0A0A]">
                        الفترة الزمنية المفضلة <span className="text-[#C5A059]">*</span>
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {SUGGESTED_TIME_WINDOWS.map((slot) => {
                          const checked = preferredTime === slot;
                          const availability = slotAvailability?.find((s) => s.slot === slot);
                          const isFull = availability ? !availability.available : false;
                          return (
                            <label
                              key={slot}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
                                isFull
                                  ? 'border-[#E4E4E1] bg-[#F4F4F2] text-[#A1A1AA] cursor-not-allowed opacity-70'
                                  : checked
                                  ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white font-semibold cursor-pointer'
                                  : 'border-[#E4E4E1] bg-white text-[#0A0A0A] hover:border-[#0A0A0A]/40 cursor-pointer'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="preferredTime"
                                  value={slot}
                                  checked={checked}
                                  disabled={isFull}
                                  onChange={() => setPreferredTime(slot)}
                                  className="accent-[#C5A059]"
                                />
                                <span>{slot}</span>
                              </span>
                              {availability && (
                                <span
                                  className={`text-[10px] font-semibold tabular-nums ${
                                    isFull
                                      ? 'text-[#B91C1C]'
                                      : checked
                                      ? 'text-[#C5A059]'
                                      : 'text-[#0F5132]'
                                  }`}
                                >
                                  {isFull ? 'مكتمل' : `متاح (${availability.remaining})`}
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                      <p className="text-[11px] text-[#71717A]">
                        فترات مفضلة مقترحة — يتم تأكيد التوقيت النهائي مع إدارة المعرض.
                      </p>
                    </fieldset>
                  </div>

                  {/* Contract-specific preference */}
                  {purpose === 'contract' && (
                    <fieldset className="space-y-2.5">
                      <legend className="text-sm font-medium text-[#0A0A0A]">
                        موضوع مناقشة الشراء المفضل
                      </legend>
                      {prefilledInstallmentNote && (
                        <div className="rounded-xl border border-[#C5A059]/60 bg-[#FAF6EC] px-4 py-3 text-xs text-[#0A0A0A] leading-relaxed">
                          <strong className="text-[#9A7835] block mb-0.5">
                            تم إرفاق خطة التقسيط المحسوبة بالموعد:
                          </strong>
                          <span>{prefilledInstallmentNote}</span>
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm cursor-pointer ${
                            purchasePreference === 'cash'
                              ? 'border-[#0A0A0A] bg-[#FAF8F2] ring-1 ring-[#C5A059] text-[#0A0A0A] font-medium'
                              : 'border-[#E4E4E1] bg-white text-[#52525B]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="purchasePreference"
                            checked={purchasePreference === 'cash'}
                            onChange={() => setPurchasePreference('cash')}
                            className="accent-[#0A0A0A]"
                          />
                          <span>شراء نقدي (كاش)</span>
                        </label>
                        <label
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm cursor-pointer ${
                            purchasePreference === 'installment'
                              ? 'border-[#0A0A0A] bg-[#FAF8F2] ring-1 ring-[#C5A059] text-[#0A0A0A] font-medium'
                              : 'border-[#E4E4E1] bg-white text-[#52525B]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="purchasePreference"
                            checked={purchasePreference === 'installment'}
                            onChange={() => setPurchasePreference('installment')}
                            className="accent-[#0A0A0A]"
                          />
                          <span>تقسيط وتمويل</span>
                        </label>
                        <label
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm cursor-pointer ${
                            purchasePreference === 'discuss'
                              ? 'border-[#0A0A0A] bg-[#FAF8F2] ring-1 ring-[#C5A059] text-[#0A0A0A] font-medium'
                              : 'border-[#E4E4E1] bg-white text-[#52525B]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="purchasePreference"
                            checked={purchasePreference === 'discuss'}
                            onChange={() => setPurchasePreference('discuss')}
                            className="accent-[#0A0A0A]"
                          />
                          <span>مناقشة الخيارات بالمعرض</span>
                        </label>
                      </div>
                    </fieldset>
                  )}

                  {/* Customer Contact Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <TextField
                      ref={nameInputRef}
                      label="الاسم الكامل"
                      name="customerName"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="أدخل اسمك ثلاثياً"
                      value={customerName}
                      error={touched.customerName ? errors.customerName : undefined}
                      required
                      onBlur={() => handleFieldBlur('customerName')}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        clearFieldError('customerName');
                      }}
                    />

                    <TextField
                      ref={phoneInputRef}
                      label="رقم الهاتف (موبايل)"
                      name="customerPhone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      dir="ltr"
                      placeholder="01273872335"
                      value={customerPhone}
                      error={touched.customerPhone ? errors.customerPhone : undefined}
                      required
                      onBlur={() => handleFieldBlur('customerPhone')}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        clearFieldError('customerPhone');
                      }}
                    />
                  </div>

                  <TextareaField
                    label="ملاحظات إضافية (اختياري)"
                    name="notes"
                    placeholder={
                      isInspection
                        ? 'مثال: أرغب في فحص السيارة بوجود فني متخصص...'
                        : 'مثال: استفسار عن مستندات التعاقد أو موعد الاستلام...'
                    }
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <Button type="submit" variant="primary" size="lg">
                      <span>مراجعة بيانات الحجز</span>
                      <ArrowLeft className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                    </Button>
                    {externalUrl && (
                      <a
                        href={externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#9A7835] hover:underline"
                      >
                        الانتقال لنظام الحجز الخارجي
                      </a>
                    )}
                  </div>
                </form>
              ) : (
                <div className="rounded-xl border border-[#E4E4E1] border-t-4 border-t-[#C5A059] bg-white p-6 sm:p-8 space-y-6 shadow-sm">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#9A7835]">الخطوة الثانية</span>
                    <h2 className="text-2xl font-bold text-[#0A0A0A]">مراجعة تفاصيل الطلب</h2>
                    <p className="text-sm text-[#52525B]">
                      تأكد من صحة البيانات قبل تسجيل طلب الحجز المبدئي.
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                      <dt className="text-xs text-[#71717A]">الغرض من الموعد</dt>
                      <dd className="mt-1 font-semibold text-[#0A0A0A]">
                        {isInspection ? 'حجز معاينة سيارة' : 'حجز موعد للعقد ومناقشة الشراء'}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                      <dt className="text-xs text-[#71717A]">السيارة</dt>
                      <dd className="mt-1 font-semibold text-[#0A0A0A]">
                        {vehicleTitle}
                        {variantParam ? ` (${variantParam})` : ''}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                      <dt className="text-xs text-[#71717A]">الفرع</dt>
                      <dd className="mt-1 font-semibold text-[#0A0A0A]">{selectedBranch.nameAr}</dd>
                    </div>
                    <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                      <dt className="text-xs text-[#71717A]">الموعد المفضل</dt>
                      <dd className="mt-1 font-semibold text-[#0A0A0A] tabular-nums">
                        {preferredDate} • {preferredTime}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                      <dt className="text-xs text-[#71717A]">الاسم</dt>
                      <dd className="mt-1 font-semibold text-[#0A0A0A]">{customerName}</dd>
                    </div>
                    <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                      <dt className="text-xs text-[#71717A]">الهاتف</dt>
                      <dd className="mt-1 font-semibold text-[#0A0A0A] tabular-nums" dir="ltr">
                        {customerPhone}
                      </dd>
                    </div>
                  </dl>

                  {notes && (
                    <div className="rounded-lg border border-[#E4E4E1] bg-[#F7F7F5] p-4">
                      <p className="text-xs text-[#71717A]">الملاحظات</p>
                      <p className="mt-1 text-sm text-[#0A0A0A]">{notes}</p>
                    </div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button
                      onClick={handleConfirmSubmit}
                      variant="primary"
                      size="lg"
                      disabled={submitting}
                    >
                      <CheckCircle2 className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                      <span>{submitting ? 'جاري حفظ الموعد...' : 'تأكيد إرسال الطلب'}</span>
                    </Button>
                    <Button onClick={() => setStep('form')} variant="secondary" size="lg">
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      <span>تعديل البيانات</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Associated Vehicle Summary Card */}
            {selectedVehicle && (
              <aside className="lg:col-span-4 rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-4 lg:sticky lg:top-24 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#9A7835]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A059]" aria-hidden="true" />
                  <span>السيارة المرتبطة بالطلب</span>
                </span>
                <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#111113]">
                  <img
                    src={selectedVehicle.images[0]?.src}
                    alt={selectedVehicle.images[0]?.alt}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0A0A0A]">{vehicleTitle}</h2>
                  {(variantParam || selectedVehicle.trim) && (
                    <p className="text-xs text-[#52525B] mt-0.5">
                      الفئة: {variantParam || selectedVehicle.trim}
                    </p>
                  )}
                  <p className="text-lg font-bold text-[#0A0A0A] mt-2 tabular-nums">
                    {vehiclePriceDisplay}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EFEFED] text-xs text-[#71717A] flex items-center justify-between">
                  <span>مرجع السيارة</span>
                  <Link
                    to={`/vehicles/${selectedVehicle.id}`}
                    className="text-[#0A0A0A] font-medium hover:text-[#9A7835] hover:underline"
                    dir="ltr"
                  >
                    {selectedVehicle.id}
                  </Link>
                </div>
              </aside>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
