import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  FileSignature,
  Lock,
  Send,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isValidEgyptianPhone } from '../../services/appointmentService';
import {
  calculateInstallmentWithApi,
  fetchInstallmentProgramsWithApi,
  submitInstallmentQuoteWithApi,
  type InstallmentQuoteRecord,
} from '../../services/installmentService';
import type { VehicleRecord, VehicleVariant } from '../../types/vehicle';
import { formatNumberAr, formatPriceEGP } from '../../utils/formatters';
import {
  calculateInstallmentOptions,
  FINANCING_PROGRAMS,
  getMinDownPaymentPercent,
  type FinancingProgramId,
  type FinancingProgramOption,
  type InstallmentCalculationResult,
} from '../../utils/installmentCalculator';
import { buildInstallmentWhatsAppUrl } from '../../utils/whatsapp';
import { Button } from '../ui/Button';
import { WhatsAppButton } from '../ui/WhatsAppButton';

interface VehicleInstallmentCalculatorProps {
  vehicle: VehicleRecord;
  selectedVariant: VehicleVariant | null;
  onSelectVariant: (variantId: string) => void;
}

const QUICK_DOWN_PERCENTS = [15, 20, 25, 30, 40, 50] as const;

export function VehicleInstallmentCalculator({
  vehicle,
  selectedVariant,
  onSelectVariant,
}: VehicleInstallmentCalculatorProps) {
  const { user } = useAuth();
  const sliderId = useId();
  const amountInputId = useId();
  const quoteFormId = useId();
  const quoteHeadingId = useId();

  const variants = vehicle.variants ?? [];
  const activeVariant = selectedVariant ?? variants[0] ?? null;

  const activePriceEGP =
    activeVariant?.officialPriceEGP ??
    vehicle.priceEGP ??
    vehicle.officialPriceRangeEGP?.[0] ??
    1000000;

  const [programId, setProgramId] = useState<FinancingProgramId>('standard');

  const defaultDownEGP = useMemo(() => {
    const minPct = getMinDownPaymentPercent(vehicle.condition, 'standard');
    return Math.round((activePriceEGP * Math.max(minPct, 25)) / 100 / 500) * 500;
  }, [activePriceEGP, vehicle.condition]);

  const [downPaymentInputEGP, setDownPaymentInputEGP] = useState<number>(defaultDownEGP);
  const [rawInputText, setRawInputText] = useState<string>(String(defaultDownEGP));
  const [selectedMonths, setSelectedMonths] = useState<number>(60);
  const [programs, setPrograms] = useState<FinancingProgramOption[]>(FINANCING_PROGRAMS);
  const [serverCalculation, setServerCalculation] = useState<InstallmentCalculationResult | null>(
    null
  );

  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteName, setQuoteName] = useState(user?.fullName ?? '');
  const [quotePhone, setQuotePhone] = useState(user?.phone ?? '');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteErrors, setQuoteErrors] = useState<{ name?: string; phone?: string }>({});
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteSubmitError, setQuoteSubmitError] = useState<string | null>(null);
  const [savedQuote, setSavedQuote] = useState<InstallmentQuoteRecord | null>(null);

  const quoteNameRef = useRef<HTMLInputElement>(null);
  const quotePhoneRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user?.fullName && !quoteName) setQuoteName(user.fullName);
    if (user?.phone && !quotePhone) setQuotePhone(user.phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.fullName, user?.phone]);

  // Sync default down payment cleanly when user switches vehicle or trim
  useEffect(() => {
    const minPct = getMinDownPaymentPercent(vehicle.condition, programId);
    const nextDown = Math.round((activePriceEGP * Math.max(minPct, 25)) / 100 / 500) * 500;
    setDownPaymentInputEGP(nextDown);
    setRawInputText(String(nextDown));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle.id, activeVariant?.id]);

  // Sync live financing programs from Express API
  useEffect(() => {
    let active = true;
    fetchInstallmentProgramsWithApi().then((livePrograms) => {
      if (active && livePrograms && livePrograms.length > 0) {
        setPrograms(livePrograms);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const localCalculation = useMemo(
    () =>
      calculateInstallmentOptions({
        vehiclePriceEGP: activePriceEGP,
        condition: vehicle.condition,
        year: vehicle.year,
        requestedDownPaymentEGP: downPaymentInputEGP,
        programId,
      }),
    [activePriceEGP, vehicle.condition, vehicle.year, downPaymentInputEGP, programId]
  );

  // Debounced live server calculation verification via POST /api/v1/installments/calculate
  useEffect(() => {
    let active = true;
    setServerCalculation(null);
    const timer = window.setTimeout(() => {
      calculateInstallmentWithApi({
        vehicleId: vehicle.id,
        variantId: activeVariant?.id,
        vehiclePriceEGP: activePriceEGP,
        condition: vehicle.condition,
        year: vehicle.year,
        downPaymentEGP: downPaymentInputEGP,
        programId,
      }).then((res) => {
        if (active && res) {
          setServerCalculation(res);
        }
      });
    }, 220);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [vehicle.id, activeVariant?.id, activePriceEGP, vehicle.condition, vehicle.year, downPaymentInputEGP, programId]);

  const calculation = serverCalculation ?? localCalculation;

  // Ensure selectedMonths always matches an available plan for this vehicle
  useEffect(() => {
    if (!calculation.plans.some((p) => p.months === selectedMonths)) {
      const preferred =
        calculation.plans.find((p) => p.months === 60) ??
        calculation.plans[calculation.plans.length - 1];
      if (preferred) setSelectedMonths(preferred.months);
    }
  }, [calculation.plans, selectedMonths]);

  const selectedPlan =
    calculation.plans.find((p) => p.months === selectedMonths) ??
    calculation.plans[calculation.plans.length - 1];

  const activeProgram =
    programs.find((p) => p.id === programId) ?? programs[0] ?? FINANCING_PROGRAMS[0];

  const applyDownPaymentAmount = (amountEGP: number) => {
    const rounded = Math.round(amountEGP / 500) * 500;
    setDownPaymentInputEGP(rounded);
    setRawInputText(String(rounded));
  };

  const applyDownPaymentPercent = (percent: number) => {
    const amount = Math.round((activePriceEGP * percent) / 100 / 500) * 500;
    setDownPaymentInputEGP(amount);
    setRawInputText(String(amount));
  };

  const handleSelectProgram = (nextProgramId: FinancingProgramId) => {
    setProgramId(nextProgramId);
    const reqMinPct = getMinDownPaymentPercent(vehicle.condition, nextProgramId);
    const reqMinEGP = Math.round((activePriceEGP * reqMinPct) / 100);
    if (downPaymentInputEGP < reqMinEGP) {
      setDownPaymentInputEGP(reqMinEGP);
      setRawInputText(String(reqMinEGP));
    }
  };

  const sliderStyle = {
    '--attr-min': calculation.minDownPaymentEGP,
    '--attr-max': calculation.maxDownPaymentEGP,
    '--control-value': calculation.effectiveDownPaymentEGP,
  } as CSSProperties;

  const contractQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (activeVariant) params.set('variant', activeVariant.nameAr);
    params.set('payment', 'installment');
    params.set('downPayment', String(calculation.effectiveDownPaymentEGP));
    params.set('downPercent', String(calculation.effectiveDownPaymentPercent));
    params.set('months', String(selectedPlan.months));
    params.set('monthly', String(selectedPlan.monthlyInstallmentEGP));
    params.set('program', activeProgram.nameAr);
    return `?${params.toString()}`;
  }, [activeVariant, calculation, selectedPlan, activeProgram]);

  const whatsappInstallmentUrl = buildInstallmentWhatsAppUrl({
    vehicle,
    selectedVariant: activeVariant,
    vehiclePriceEGP: activePriceEGP,
    downPaymentEGP: calculation.effectiveDownPaymentEGP,
    downPaymentPercent: calculation.effectiveDownPaymentPercent,
    plan: selectedPlan,
    program: activeProgram,
  });

  const baseMinPct = vehicle.condition === 'new' ? 15 : 20;
  const visiblePercentPresets = QUICK_DOWN_PERCENTS.filter((pct) => pct >= baseMinPct);

  const validateQuoteFields = () => {
    const errs: { name?: string; phone?: string } = {};
    if (quoteName.trim().length < 3) {
      errs.name = 'يُرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
    }
    if (!isValidEgyptianPhone(quotePhone)) {
      errs.phone = 'يُرجى إدخال رقم هاتف مصري صحيح.';
    }
    return errs;
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateQuoteFields();
    setQuoteErrors(errs);
    if (errs.name) {
      quoteNameRef.current?.focus();
      return;
    }
    if (errs.phone) {
      quotePhoneRef.current?.focus();
      return;
    }

    setQuoteSubmitting(true);
    setQuoteSubmitError(null);
    try {
      const record = await submitInstallmentQuoteWithApi(
        {
          vehicleId: vehicle.id,
          variantId: activeVariant?.id,
          downPaymentEGP: calculation.effectiveDownPaymentEGP,
          months: selectedPlan.months,
          programId,
          customerName: quoteName.trim(),
          customerPhone: quotePhone.trim(),
          notes: quoteNotes.trim() || undefined,
        },
        {
          vehicleTitle: `${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
          variantName: activeVariant?.nameAr ?? vehicle.trim,
          vehiclePriceEGP: calculation.vehiclePriceEGP,
          downPaymentPercent: calculation.effectiveDownPaymentPercent,
          monthlyInstallmentEGP: selectedPlan.monthlyInstallmentEGP,
        }
      );
      setSavedQuote(record);
      setQuoteNotes('');
    } catch (err) {
      setQuoteSubmitError(
        err instanceof Error ? err.message : 'تعذر تسجيل طلب التقسيط حالياً، يُرجى المحاولة مجدداً.'
      );
    } finally {
      setQuoteSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
          <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
          <span>حاسبة التمويل التفاعلية</span>
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#0A0A0A] mt-1">
          احسب المقدم واكتشف خيارات التقسيط المتاحة لك
        </h2>
        <p className="text-xs sm:text-sm text-[#52525B] mt-1">
          أدخل مبلغ المقدم المتوفر لديك أو حرّك المؤشر لترى فوراً كافة خطط السداد والبرامج التمويلية
          المتاحة لهذه السيارة.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E4E4E1] bg-white p-5 sm:p-8 space-y-8 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
        {/* 1. Variant Selector (if vehicle has multiple variants) */}
        {variants.length > 1 && (
          <div className="space-y-2.5">
            <span className="block text-xs font-bold text-[#52525B]">
              1. الفئة المختارة لحساب التقسيط
            </span>
            <div className="flex flex-wrap gap-2.5" role="group" aria-label="اختيار فئة السيارة">
              {variants.map((variant) => {
                const isSelected = activeVariant?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => onSelectVariant(variant.id)}
                    aria-pressed={isSelected}
                    className={`rounded-xl border px-4 py-2.5 text-right transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] border-b-2 border-b-[#C5A059] shadow-sm'
                        : 'bg-[#F7F7F5] text-[#0A0A0A] border-[#E4E4E1] hover:border-[#0A0A0A]/50 hover:bg-white'
                    }`}
                  >
                    <span className="block text-xs sm:text-sm font-bold">{variant.nameAr}</span>
                    <span
                      className={`block text-[11px] mt-0.5 tabular-nums ${
                        isSelected ? 'text-[#C5A059]' : 'text-[#71717A]'
                      }`}
                    >
                      {formatPriceEGP(variant.officialPriceEGP)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Down Payment Input + Slider + Percentage Chips */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-xl border border-[#E4E4E1] bg-[#FAF9F6] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor={amountInputId}
                  className="text-sm sm:text-base font-bold text-[#0A0A0A] flex items-center gap-2"
                >
                  <Wallet className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <span>كم المقدم الذي ترغب بدفعه؟</span>
                </label>
                <span className="rounded-md bg-[#0A0A0A] text-white px-3 py-1 text-xs font-bold tabular-nums">
                  نسبة المقدم: {calculation.effectiveDownPaymentPercent}%
                </span>
              </div>

              {/* Direct Numeric EGP Input */}
              <div className="relative">
                <input
                  id={amountInputId}
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={rawInputText}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/[^\d]/g, '');
                    setRawInputText(digitsOnly);
                    const parsed = Number(digitsOnly);
                    if (!Number.isNaN(parsed)) {
                      setDownPaymentInputEGP(parsed);
                    }
                  }}
                  onBlur={() => {
                    setDownPaymentInputEGP(calculation.effectiveDownPaymentEGP);
                    setRawInputText(String(calculation.effectiveDownPaymentEGP));
                  }}
                  className="w-full rounded-xl border border-[#D4D4D0] bg-white pl-16 pr-4 py-3.5 text-lg sm:text-xl font-bold text-[#0A0A0A] tabular-nums focus:border-[#0A0A0A] focus:outline-none"
                  aria-describedby={`${sliderId}-hint`}
                />
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#71717A]">
                  ج.م EGP
                </span>
              </div>

              {/* Native Range Slider (Modern Web Guidance) */}
              <div className="space-y-1.5">
                <label htmlFor={sliderId} className="visually-hidden">
                  مؤشر تحديد قيمة المقدم بالجنيه المصري
                </label>
                <input
                  id={sliderId}
                  type="range"
                  className="luxury-range-slider"
                  min={calculation.minDownPaymentEGP}
                  max={calculation.maxDownPaymentEGP}
                  step={5000}
                  value={calculation.effectiveDownPaymentEGP}
                  aria-valuetext={`${formatPriceEGP(calculation.effectiveDownPaymentEGP)} (${
                    calculation.effectiveDownPaymentPercent
                  }%)`}
                  style={sliderStyle}
                  onChange={(e) => applyDownPaymentAmount(Number(e.target.value))}
                />
                <div
                  id={`${sliderId}-hint`}
                  className="flex items-center justify-between text-[11px] text-[#71717A] tabular-nums"
                >
                  <span>
                    أقل مقدم ({calculation.minDownPaymentPercent}%):{' '}
                    <strong className="text-[#0A0A0A]">
                      {formatPriceEGP(calculation.minDownPaymentEGP)}
                    </strong>
                  </span>
                  <span>
                    حتى 85%:{' '}
                    <strong className="text-[#0A0A0A]">
                      {formatPriceEGP(calculation.maxDownPaymentEGP)}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Quick Percentage Chips */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#52525B]">
                  اختيار سريع لنسبة المقدم:
                </span>
                <div className="flex flex-wrap gap-2">
                  {visiblePercentPresets.map((pct) => {
                    const isCurrent = Math.abs(calculation.effectiveDownPaymentPercent - pct) <= 1;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => applyDownPaymentPercent(pct)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                          isCurrent
                            ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                            : 'bg-white text-[#0A0A0A] border-[#D4D4D0] hover:border-[#0A0A0A]'
                        }`}
                      >
                        {pct === baseMinPct ? `${pct}% (أقل مقدم)` : `${pct}%`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {calculation.validationMessageAr && (
                <div
                  role="status"
                  className="rounded-lg border border-[#E6D4A7] bg-[#FAF6EC] px-3.5 py-2.5 text-xs text-[#7A5E24] flex items-start gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#9A7835]" aria-hidden="true" />
                  <span>{calculation.validationMessageAr}</span>
                </div>
              )}
            </div>

            {/* Financing Programs Eligibility Selector */}
            <div className="space-y-3">
              <span className="block text-xs font-bold text-[#52525B]">
                برامج التمويل المتاحة بحسب نسبة المقدم:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {calculation.availablePrograms.map((prog) => {
                  const isActive = programId === prog.id;
                  return (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => handleSelectProgram(prog.id)}
                      aria-pressed={isActive}
                      className={`rounded-xl border p-3.5 text-right transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                        isActive
                          ? 'border-[#0A0A0A] bg-[#FAF8F2] ring-1 ring-[#C5A059]'
                          : 'border-[#E4E4E1] bg-white hover:border-[#0A0A0A]/45'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-bold text-[#0A0A0A]">{prog.nameAr}</span>
                          {prog.unlocked ? (
                            <BadgeCheck
                              className="h-4 w-4 text-[#0F5132] shrink-0"
                              aria-label="متاح لمقدمك الحالي"
                            />
                          ) : (
                            <Lock
                              className="h-3.5 w-3.5 text-[#9A7835] shrink-0"
                              aria-label="يتطلب رفع المقدم"
                            />
                          )}
                        </div>
                        <p className="text-[11px] text-[#71717A] leading-relaxed">
                          {prog.subtitleAr}
                        </p>
                      </div>

                      <span
                        className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md w-fit ${
                          prog.unlocked
                            ? 'bg-[#ECFDF5] text-[#0F5132]'
                            : 'bg-[#FAF6EC] text-[#9A7835]'
                        }`}
                      >
                        {prog.unlocked
                          ? 'متاح لمقدمك الحالي'
                          : `يفتح عند مقدم ${prog.minDownPaymentPercent}%`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Privilege Tier & Smart Next-Tier Unlock Tip */}
            <div className="rounded-xl border border-[#E4E4E1] bg-white p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-[#0A0A0A]">
                    {calculation.activeTier.titleAr}
                  </h3>
                </div>
                <span className="rounded-full bg-[#FAF6EC] border border-[#C5A059]/45 px-2.5 py-0.5 text-[11px] font-semibold text-[#9A7835]">
                  {calculation.activeTier.badgeAr}
                </span>
              </div>

              <ul className="space-y-1.5 text-xs text-[#52525B]">
                {calculation.activeTier.perksAr.map((perk, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-[#0F5132] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>

              {calculation.nextTierPercent &&
                calculation.nextTierUpgradeDeltaEGP &&
                calculation.nextTierUpgradeDeltaEGP > 0 && (
                  <div className="mt-2 pt-3 border-t border-[#EFEFED] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#52525B]">
                      <strong className="text-[#0A0A0A]">نصيحة ذكية:</strong> بإضافة{' '}
                      <span className="font-bold text-[#9A7835] tabular-nums">
                        {formatPriceEGP(calculation.nextTierUpgradeDeltaEGP)}
                      </span>{' '}
                      للمقدم ({calculation.nextTierPercent}%):{' '}
                      {calculation.activeTier.nextTierHintAr}
                    </p>
                    <button
                      type="button"
                      onClick={() => applyDownPaymentPercent(calculation.nextTierPercent!)}
                      className="shrink-0 rounded-lg bg-[#FAF6EC] border border-[#C5A059] px-3 py-1.5 text-xs font-bold text-[#0A0A0A] hover:bg-[#C5A059] hover:text-[#0A0A0A] transition-colors cursor-pointer"
                    >
                      جرّب مقدم {calculation.nextTierPercent}%
                    </button>
                  </div>
                )}
            </div>
          </div>

          {/* 3. Right/Left Column: Available Tenure Options Matrix & Selected Plan Checkout Summary */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-bold text-[#0A0A0A]">
                  خطط الأقساط المتاحة لمقدمك ({calculation.plans.length} خيارات)
                </h3>
                <span className="text-[11px] text-[#71717A]">اختر المدة الأنسب</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="مدد التقسيط المتاحة">
                {calculation.plans.map((plan) => {
                  const isSelected = selectedPlan.months === plan.months;
                  return (
                    <button
                      key={plan.months}
                      type="button"
                      onClick={() => setSelectedMonths(plan.months)}
                      aria-pressed={isSelected}
                      className={`relative rounded-xl border p-3.5 text-right cursor-pointer ${
                        isSelected
                          ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] ring-2 ring-[#C5A059]'
                          : 'bg-[#FAF9F6] text-[#0A0A0A] border-[#E4E4E1] hover:border-[#0A0A0A] hover:bg-white'
                      }`}
                    >
                      {plan.badgeAr && (
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold mb-1.5 ${
                            isSelected
                              ? 'bg-[#C5A059] text-[#0A0A0A]'
                              : 'bg-white border border-[#E4E4E1] text-[#9A7835]'
                          }`}
                        >
                          {plan.badgeAr}
                        </span>
                      )}
                      <div
                        className={`text-xs font-medium ${
                          isSelected ? 'text-white/85' : 'text-[#52525B]'
                        }`}
                      >
                        {plan.yearsLabelAr}
                      </div>
                      <div
                        className={`mt-1 text-base sm:text-lg font-bold tabular-nums ${
                          isSelected ? 'text-white' : 'text-[#0A0A0A]'
                        }`}
                      >
                        {formatNumberAr(plan.monthlyInstallmentEGP)}{' '}
                        <span
                          className={`text-[11px] font-normal ${
                            isSelected ? 'text-[#C5A059]' : 'text-[#71717A]'
                          }`}
                        >
                          ج.م/شهر
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Plan Jet-Black Summary Card */}
            {selectedPlan && (
              <div className="rounded-2xl bg-[#080808] text-white border border-white/10 p-5 sm:p-6 space-y-5 shadow-xl">
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[11px] font-semibold text-[#C5A059]">
                      ملخص خطة التقسيط المختارة
                    </span>
                    <div className="text-2xl sm:text-3xl font-bold text-white mt-1 tabular-nums">
                      {formatPriceEGP(selectedPlan.monthlyInstallmentEGP)}
                      <span className="text-xs font-normal text-[#A1A1AA]"> / شهرياً</span>
                    </div>
                  </div>
                  <span className="rounded-lg bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-white tabular-nums">
                    {selectedPlan.months} شهراً
                  </span>
                </div>

                <dl className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <dt>سعر السيارة / الفئة</dt>
                    <dd className="font-semibold text-white tabular-nums">
                      {formatPriceEGP(calculation.vehiclePriceEGP)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <dt>دفعة المقدم ({calculation.effectiveDownPaymentPercent}%)</dt>
                    <dd className="font-semibold text-[#C5A059] tabular-nums">
                      {formatPriceEGP(calculation.effectiveDownPaymentEGP)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <dt>مبلغ التمويل المتبقي</dt>
                    <dd className="font-semibold text-white tabular-nums">
                      {formatPriceEGP(calculation.financedPrincipalEGP)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <dt>برنامج التمويل</dt>
                    <dd className="font-semibold text-white">{activeProgram.nameAr}</dd>
                  </div>
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <dt>المصاريف الإدارية التقديرية</dt>
                    <dd className="font-semibold text-white tabular-nums">
                      {selectedPlan.adminFeeEGP === 0
                        ? '0 ج.م (إعفاء شريحة VIP)'
                        : formatPriceEGP(selectedPlan.adminFeeEGP)}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    aria-expanded={quoteOpen}
                    aria-controls={quoteFormId}
                    onClick={() => {
                      setQuoteOpen((prev) => !prev);
                      setSavedQuote(null);
                      setQuoteSubmitError(null);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-lg bg-[#C5A059] text-[#0A0A0A] px-5 py-3 text-sm font-bold hover:bg-[#D9B872] transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{quoteOpen ? 'إخفاء نموذج طلب التقسيط' : 'إرسال طلب عرض تقسيط رسمي'}</span>
                  </button>

                  {quoteOpen && (
                    <div
                      id={quoteFormId}
                      className="rounded-xl border border-white/15 bg-white/[0.04] p-4 space-y-3"
                    >
                      {savedQuote ? (
                        <div role="status" className="space-y-2.5 text-xs">
                          <div className="flex items-center gap-2 text-[#6EE7B7] font-bold">
                            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>تم تسجيل طلب التقسيط بنجاح</span>
                          </div>
                          <p className="text-white/85">
                            رقم المرجع:{' '}
                            <strong className="text-[#C5A059] tabular-nums" dir="ltr">
                              {savedQuote.referenceId}
                            </strong>
                          </p>
                          <p className="text-[#A1A1AA] leading-relaxed">
                            سيقوم فريق التمويل في Luxury GB Auto بالتواصل معك لمراجعة الأوراق وتأكيد
                            العرض النهائي.
                          </p>
                          {user && (
                            <Link
                              to="/account"
                              className="inline-block text-[#C5A059] font-semibold hover:underline"
                            >
                              متابعة طلبات التقسيط في حسابي ←
                            </Link>
                          )}
                        </div>
                      ) : (
                        <form
                          aria-labelledby={quoteHeadingId}
                          onSubmit={handleQuoteSubmit}
                          noValidate
                          className="space-y-3"
                        >
                          <h4 id={quoteHeadingId} className="text-xs font-bold text-[#C5A059]">
                            احفظ خطة التقسيط ليراجعها فريق التمويل
                          </h4>

                          {quoteSubmitError && (
                            <div
                              role="alert"
                              className="rounded-lg border border-red-400/50 bg-red-950/50 px-3 py-2 text-xs text-red-200"
                            >
                              {quoteSubmitError}
                            </div>
                          )}

                          <div className="space-y-1">
                            <label htmlFor={`${quoteFormId}-name`} className="block text-xs text-white/85">
                              الاسم الكامل <span aria-hidden="true" className="text-[#C5A059]">*</span>
                            </label>
                            <input
                              ref={quoteNameRef}
                              id={`${quoteFormId}-name`}
                              name="quoteCustomerName"
                              type="text"
                              autoComplete="name"
                              required
                              aria-invalid={quoteErrors.name ? 'true' : undefined}
                              value={quoteName}
                              onBlur={() =>
                                setQuoteErrors((prev) => ({ ...prev, name: validateQuoteFields().name }))
                              }
                              onChange={(e) => {
                                setQuoteName(e.target.value);
                                if (quoteErrors.name) setQuoteErrors((p) => ({ ...p, name: undefined }));
                              }}
                              className="w-full min-h-[44px] rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#C5A059] focus:outline-none"
                              placeholder="أحمد محمود"
                            />
                            {quoteErrors.name && (
                              <span role="alert" className="block text-[11px] text-red-300">
                                {quoteErrors.name}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1">
                            <label htmlFor={`${quoteFormId}-phone`} className="block text-xs text-white/85">
                              رقم الهاتف <span aria-hidden="true" className="text-[#C5A059]">*</span>
                            </label>
                            <input
                              ref={quotePhoneRef}
                              id={`${quoteFormId}-phone`}
                              name="quoteCustomerPhone"
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel"
                              dir="ltr"
                              required
                              aria-invalid={quoteErrors.phone ? 'true' : undefined}
                              value={quotePhone}
                              onBlur={() =>
                                setQuoteErrors((prev) => ({ ...prev, phone: validateQuoteFields().phone }))
                              }
                              onChange={(e) => {
                                setQuotePhone(e.target.value);
                                if (quoteErrors.phone) setQuoteErrors((p) => ({ ...p, phone: undefined }));
                              }}
                              className="w-full min-h-[44px] rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#C5A059] focus:outline-none"
                              placeholder="01273872335"
                            />
                            {quoteErrors.phone && (
                              <span role="alert" className="block text-[11px] text-red-300">
                                {quoteErrors.phone}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1">
                            <label htmlFor={`${quoteFormId}-notes`} className="block text-xs text-white/85">
                              ملاحظات إضافية (اختياري)
                            </label>
                            <textarea
                              id={`${quoteFormId}-notes`}
                              name="quoteNotes"
                              rows={2}
                              value={quoteNotes}
                              onChange={(e) => setQuoteNotes(e.target.value)}
                              className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#C5A059] focus:outline-none resize-y"
                              placeholder="مثال: أرغب في التقسيط عبر بنك معين أو استبدال سيارتي الحالية..."
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={quoteSubmitting}
                            className="w-full min-h-[44px] rounded-lg bg-white text-[#0A0A0A] text-xs font-bold hover:bg-[#F4F4F2] transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {quoteSubmitting ? 'جاري تسجيل الطلب...' : 'تأكيد وإرسال طلب التقسيط'}
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                  <WhatsAppButton
                    href={whatsappInstallmentUrl}
                    label="اطلب هذه الخطة عبر واتساب"
                    size="lg"
                    className="w-full"
                  />
                  <Button
                    to={`/booking/contract/${vehicle.id}${contractQuery}`}
                    variant="secondary"
                    size="lg"
                    className="w-full !bg-white !text-[#0A0A0A] hover:!bg-[#F4F4F2]"
                  >
                    <FileSignature className="h-4 w-4 text-[#0A0A0A]" aria-hidden="true" />
                    <span>حجز موعد تعاقد بالتقسيط</span>
                  </Button>
                </div>

                <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                  * الأرقام التمويلية أعلاه استرشادية فقط؛ تخضع الشروط النهائية لموافقة
                  البنك أو شركة التمويل المختارة عند التعاقد بالمعرض.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
