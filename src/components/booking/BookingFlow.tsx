import { useId, useRef, useState } from 'react';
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
  getExternalBookingDestination,
  submitAppointment,
  validateAppointmentForm,
  type AppointmentFormErrors,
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
  const [purchasePreference, setPurchasePreference] = useState<'cash' | 'discuss'>('cash');
  const [notes, setNotes] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<AppointmentFormErrors>({});
  const [step, setStep] = useState<'form' | 'review' | 'confirmed'>('form');
  const [confirmedRecord, setConfirmedRecord] = useState<AppointmentRecord | null>(null);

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
  const vehiclePriceDisplay = selectedVehicle?.priceEGP
    ? formatPriceEGP(selectedVehicle.priceEGP)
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

  const handleConfirmSubmit = () => {
    const record = submitAppointment({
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
  };

  return (
    <div className="bg-[#0E0E10] text-[#F4F3EF] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="space-y-3 border-b border-white/10 pb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4BD82]/35 bg-[#D4BD82]/10 px-3.5 py-1 text-xs font-semibold text-[#D4BD82]">
            {isInspection ? (
              <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <FileSignature className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {isInspection
                ? 'حجز معاينة سيارة — Inspection Appointment'
                : 'حجز موعد للعقد ومناقشة الشراء — Contract Discussion'}
            </span>
          </div>
          <h1 id={headingId} className="text-2xl sm:text-4xl font-bold text-[#F4F3EF]">
            {isInspection ? 'احجز موعد معاينة للسيارة' : 'احجز موعداً لإجراءات العقد والشراء'}
          </h1>
          <p className="text-sm sm:text-base text-[#B8B4AA] max-w-2xl">
            {isInspection
              ? 'اختر الفرع والتاريخ والفترة الزمنية المناسبة لمعاينة السيارة ميدانياً ومراجعة حالتها مع فريق المعرض.'
              : 'خصص موعداً مستقلاً مع مسؤول المبيعات لمناقشة بنود التعاقد وإتمام خطوات شراء السيارة المختارة.'}
          </p>
        </div>

        {/* Step Indicator */}
        <nav aria-label="خطوات الحجز">
          <ol className="flex flex-wrap items-center gap-3 text-xs sm:text-sm list-none m-0 p-0">
            <li
              aria-current={step === 'form' ? 'step' : undefined}
              className={`px-3.5 py-2 rounded-xl border ${
                step === 'form'
                  ? 'border-[#D4BD82] bg-[#D4BD82]/15 text-[#D4BD82] font-semibold'
                  : 'border-white/15 text-[#B8B4AA]'
              }`}
            >
              1. تفاصيل الموعد والبيانات
            </li>
            <li
              aria-current={step === 'review' ? 'step' : undefined}
              className={`px-3.5 py-2 rounded-xl border ${
                step === 'review'
                  ? 'border-[#D4BD82] bg-[#D4BD82]/15 text-[#D4BD82] font-semibold'
                  : 'border-white/15 text-[#B8B4AA]'
              }`}
            >
              2. مراجعة الطلب
            </li>
            <li
              aria-current={step === 'confirmed' ? 'step' : undefined}
              className={`px-3.5 py-2 rounded-xl border ${
                step === 'confirmed'
                  ? 'border-[#6FE39B]/60 bg-[#1B7F45]/20 text-[#6FE39B] font-semibold'
                  : 'border-white/15 text-[#B8B4AA]'
              }`}
            >
              3. إرسال الطلب والخطوة التالية
            </li>
          </ol>
        </nav>

        {step === 'confirmed' && confirmedRecord ? (
          <div className="rounded-3xl border border-[#6FE39B]/40 bg-[#141A16] p-6 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-[#1B7F45]/25 border border-[#6FE39B]/40 flex items-center justify-center text-[#6FE39B] shrink-0">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <div>
                <span className="text-xs font-semibold text-[#6FE39B]">
                  تم تسجيل طلب الحجز بنجاح (محاكاة واجهة أمامية)
                </span>
                <h2 className="text-2xl font-bold text-[#F4F3EF] mt-1">
                  رقم المرجع التجريبي:{' '}
                  <span dir="ltr" className="text-[#D4BD82]">
                    {confirmedRecord.referenceId}
                  </span>
                </h2>
              </div>
            </div>

            <div className="rounded-2xl border border-[#D4BD82]/25 bg-[#121316] p-5 text-xs sm:text-sm text-[#B8B4AA] flex items-start gap-3">
              <Info className="h-5 w-5 text-[#D4BD82] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                هذا الطلب محفوظ محلياً كحجز محاكى ولا يمثل تأكيداً آلياً فورياً في جدول المعرض
                الفعلي. لتأكيد الموعد مباشرة مع فريق المبيعات، يمكنك إرسال ملخص الطلب عبر واتساب أو
                الاتصال على <span dir="ltr">{DEALERSHIP_CONFIG.phones[0]}</span>.
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#111214] p-4">
                <dt className="text-xs text-[#B8B4AA]">نوع الموعد</dt>
                <dd className="mt-1 font-semibold text-[#F4F3EF]">
                  {isInspection ? 'معاينة سيارة' : 'موعد عقد ومناقشة شراء'}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111214] p-4">
                <dt className="text-xs text-[#B8B4AA]">السيارة المرتبطة</dt>
                <dd className="mt-1 font-semibold text-[#D4BD82]">{confirmedRecord.vehicleTitle}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111214] p-4">
                <dt className="text-xs text-[#B8B4AA]">الفرع المختار</dt>
                <dd className="mt-1 font-semibold text-[#F4F3EF]">{confirmedRecord.branchNameAr}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111214] p-4">
                <dt className="text-xs text-[#B8B4AA]">التاريخ والوقت المفضل</dt>
                <dd className="mt-1 font-semibold text-[#F4F3EF]">
                  {confirmedRecord.preferredDate} • {confirmedRecord.preferredTime}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111214] p-4">
                <dt className="text-xs text-[#B8B4AA]">اسم العميل</dt>
                <dd className="mt-1 font-semibold text-[#F4F3EF]">{confirmedRecord.customerName}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111214] p-4">
                <dt className="text-xs text-[#B8B4AA]">رقم الهاتف</dt>
                <dd className="mt-1 font-semibold text-[#F4F3EF]" dir="ltr">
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
              <Button to={`/vehicles/${confirmedRecord.vehicleId}`} variant="secondary" size="lg">
                <span>العودة لصفحة السيارة</span>
              </Button>
              <Button to="/account" variant="ghost" size="lg">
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
                  className="rounded-3xl border border-white/10 bg-[#141418] p-6 sm:p-8 space-y-6"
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
                    <legend className="text-sm font-medium text-[#F4F3EF]">
                      اختر الفرع المفضل <span className="text-[#D4BD82]">*</span>
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {DEALERSHIP_CONFIG.branches.map((branch) => {
                        const checked = branchId === branch.id;
                        return (
                          <label
                            key={branch.id}
                            className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#D4BD82] bg-[#D4BD82]/10'
                                : 'border-white/15 bg-[#101014] hover:border-[#D4BD82]/40'
                            }`}
                          >
                            <input
                              type="radio"
                              name="branchId"
                              value={branch.id}
                              checked={checked}
                              onChange={() => setBranchId(branch.id)}
                              className="mt-1 accent-[#D4BD82]"
                            />
                            <div>
                              <span className="font-semibold text-sm text-[#F4F3EF] flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-[#D4BD82]" aria-hidden="true" />
                                <span>{branch.nameAr}</span>
                              </span>
                              <span className="block text-xs text-[#B8B4AA] mt-1">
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
                      <legend className="text-sm font-medium text-[#F4F3EF]">
                        الفترة الزمنية المفضلة <span className="text-[#D4BD82]">*</span>
                      </legend>
                      <div className="grid grid-cols-2 gap-2">
                        {SUGGESTED_TIME_WINDOWS.map((slot) => {
                          const checked = preferredTime === slot;
                          return (
                            <label
                              key={slot}
                              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs cursor-pointer transition-colors ${
                                checked
                                  ? 'border-[#D4BD82] bg-[#D4BD82]/15 text-[#D4BD82] font-semibold'
                                  : 'border-white/15 bg-[#101014] text-[#F4F3EF]'
                              }`}
                            >
                              <input
                                type="radio"
                                name="preferredTime"
                                value={slot}
                                checked={checked}
                                onChange={() => setPreferredTime(slot)}
                                className="accent-[#D4BD82]"
                              />
                              <span>{slot}</span>
                            </label>
                          );
                        })}
                      </div>
                      <p className="text-[11px] text-[#B8B4AA]">
                        فترات مفضلة مقترحة — يتم تأكيد التوقيت النهائي مع إدارة المعرض.
                      </p>
                    </fieldset>
                  </div>

                  {/* Contract-specific preference */}
                  {purpose === 'contract' && (
                    <fieldset className="space-y-2.5">
                      <legend className="text-sm font-medium text-[#F4F3EF]">
                        موضوع مناقشة الشراء المفضل
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm cursor-pointer ${
                            purchasePreference === 'cash'
                              ? 'border-[#D4BD82] bg-[#D4BD82]/10 text-[#F4F3EF]'
                              : 'border-white/15 bg-[#101014] text-[#B8B4AA]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="purchasePreference"
                            checked={purchasePreference === 'cash'}
                            onChange={() => setPurchasePreference('cash')}
                            className="accent-[#D4BD82]"
                          />
                          <span>شراء نقدي (كاش)</span>
                        </label>
                        <label
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm cursor-pointer ${
                            purchasePreference === 'discuss'
                              ? 'border-[#D4BD82] bg-[#D4BD82]/10 text-[#F4F3EF]'
                              : 'border-white/15 bg-[#101014] text-[#B8B4AA]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="purchasePreference"
                            checked={purchasePreference === 'discuss'}
                            onChange={() => setPurchasePreference('discuss')}
                            className="accent-[#D4BD82]"
                          />
                          <span>مناقشة خيارات السداد المتاحة بالمعرض</span>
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
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    {externalUrl && (
                      <a
                        href={externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#D4BD82] hover:underline"
                      >
                        الانتقال لنظام الحجز الخارجي
                      </a>
                    )}
                  </div>
                </form>
              ) : (
                <div className="rounded-3xl border border-[#D4BD82]/35 bg-[#141418] p-6 sm:p-8 space-y-6">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#D4BD82]">الخطوة الثانية</span>
                    <h2 className="text-2xl font-bold text-[#F4F3EF]">مراجعة تفاصيل الطلب</h2>
                    <p className="text-sm text-[#B8B4AA]">
                      تأكد من صحة البيانات قبل تسجيل طلب الحجز المبدئي.
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-white/10 bg-[#101014] p-4">
                      <dt className="text-xs text-[#B8B4AA]">الغرض من الموعد</dt>
                      <dd className="mt-1 font-semibold text-[#D4BD82]">
                        {isInspection ? 'حجز معاينة سيارة' : 'حجز موعد للعقد ومناقشة الشراء'}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#101014] p-4">
                      <dt className="text-xs text-[#B8B4AA]">السيارة</dt>
                      <dd className="mt-1 font-semibold text-[#F4F3EF]">
                        {vehicleTitle}
                        {variantParam ? ` (${variantParam})` : ''}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#101014] p-4">
                      <dt className="text-xs text-[#B8B4AA]">الفرع</dt>
                      <dd className="mt-1 font-semibold text-[#F4F3EF]">{selectedBranch.nameAr}</dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#101014] p-4">
                      <dt className="text-xs text-[#B8B4AA]">الموعد المفضل</dt>
                      <dd className="mt-1 font-semibold text-[#F4F3EF]">
                        {preferredDate} • {preferredTime}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#101014] p-4">
                      <dt className="text-xs text-[#B8B4AA]">الاسم</dt>
                      <dd className="mt-1 font-semibold text-[#F4F3EF]">{customerName}</dd>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#101014] p-4">
                      <dt className="text-xs text-[#B8B4AA]">الهاتف</dt>
                      <dd className="mt-1 font-semibold text-[#F4F3EF]" dir="ltr">
                        {customerPhone}
                      </dd>
                    </div>
                  </dl>

                  {notes && (
                    <div className="rounded-xl border border-white/10 bg-[#101014] p-4">
                      <p className="text-xs text-[#B8B4AA]">الملاحظات</p>
                      <p className="mt-1 text-sm text-[#F4F3EF]">{notes}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button onClick={handleConfirmSubmit} variant="primary" size="lg">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      <span>تأكيد إرسال الطلب</span>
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
              <aside className="lg:col-span-4 rounded-3xl border border-[#D4BD82]/25 bg-[#141418] p-5 space-y-4 lg:sticky lg:top-24">
                <span className="text-xs font-semibold text-[#D4BD82]">السيارة المرتبطة بالطلب</span>
                <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#101014]">
                  <img
                    src={selectedVehicle.images[0]?.src}
                    alt={selectedVehicle.images[0]?.alt}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#F4F3EF]">{vehicleTitle}</h2>
                  {(variantParam || selectedVehicle.trim) && (
                    <p className="text-xs text-[#B8B4AA] mt-0.5">
                      الفئة: {variantParam || selectedVehicle.trim}
                    </p>
                  )}
                  <p className="text-base font-bold text-[#D4BD82] mt-2">{vehiclePriceDisplay}</p>
                </div>
                <div className="pt-3 border-t border-white/10 text-xs text-[#B8B4AA] flex items-center justify-between">
                  <span>مرجع السيارة</span>
                  <Link
                    to={`/vehicles/${selectedVehicle.id}`}
                    className="text-[#D4BD82] hover:underline"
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
