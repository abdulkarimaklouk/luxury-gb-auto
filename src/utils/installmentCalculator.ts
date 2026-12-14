import type { VehicleCondition, VehicleRecord, VehicleVariant } from '../types/vehicle';
import { formatNumberAr, formatPriceEGP } from './formatters';

export type FinancingProgramId = 'standard' | 'islamic' | 'fast_track';

export interface FinancingProgramOption {
  id: FinancingProgramId;
  nameAr: string;
  subtitleAr: string;
  minDownPaymentPercent: number;
  baseAnnualFlatRate: number;
  adminFeePercent: number;
  featuresAr: string[];
}

export const FINANCING_PROGRAMS: FinancingProgramOption[] = [
  {
    id: 'standard',
    nameAr: 'تمويل بنكي قياسي',
    subtitleAr: 'أقل مقدم يبدأ من 15% للزيرو و20% للمستعمل',
    minDownPaymentPercent: 15,
    baseAnnualFlatRate: 0.132,
    adminFeePercent: 0.015,
    featuresAr: [
      'متاح للموظفين وأصحاب السجلات التجارية والمهن الحرة',
      'أطول فترة سداد تصل إلى 84 شهراً للسيارات الجديدة',
      'إمكانية السداد المبكر مع خصم الفوائد المتبقية',
    ],
  },
  {
    id: 'islamic',
    nameAr: 'تمويل مرابحة إسلامية',
    subtitleAr: 'عقد مرابحة متوافق مع الشريعة بهامش ربح ثابت ومعلوم',
    minDownPaymentPercent: 20,
    baseAnnualFlatRate: 0.135,
    adminFeePercent: 0.0125,
    featuresAr: [
      'شراء وملكية ثم بيع بالمرابحة بأقساط ثابتة طوال المدة',
      'بدون غرامات ربوية وبشروط تعاقد واضحة ومعلنة',
      'متاح للسيارات الجديدة والمستعملة المعتمدة',
    ],
  },
  {
    id: 'fast_track',
    nameAr: 'موافقة سريعة (بدون إثبات عمل)',
    subtitleAr: 'بصورة البطاقة فقط ومزايا بدون حظر بيع بدءاً من مقدم 40%',
    minDownPaymentPercent: 40,
    baseAnnualFlatRate: 0.122,
    adminFeePercent: 0.01,
    featuresAr: [
      'إجراءات مخففة بصورة بطاقة الرقم القومي فقط',
      'موافقة تمويلية مبدئية سريعة خلال 24 ساعة عمل',
      'إمكانية الإعفاء من حظر البيع عند مقدم 50% فأكثر',
    ],
  },
];

export interface DownPaymentPrivilegeTier {
  id: 'starter' | 'flexible' | 'fast_track' | 'vip';
  minPercent: number;
  titleAr: string;
  badgeAr: string;
  perksAr: string[];
  nextTierPercent?: number;
  nextTierHintAr?: string;
}

export interface InstallmentTenurePlan {
  months: number;
  yearsLabelAr: string;
  badgeAr?: string;
  annualFlatRate: number;
  monthlyInstallmentEGP: number;
  financedPrincipalEGP: number;
  totalProfitEGP: number;
  totalFinancedPayableEGP: number;
  totalOutOfPocketWithDownEGP: number;
  adminFeeEGP: number;
}

export interface InstallmentCalculationResult {
  vehiclePriceEGP: number;
  minDownPaymentPercent: number;
  minDownPaymentEGP: number;
  maxDownPaymentEGP: number;
  requestedDownPaymentEGP: number;
  effectiveDownPaymentEGP: number;
  effectiveDownPaymentPercent: number;
  financedPrincipalEGP: number;
  isBelowMinimum: boolean;
  isAboveMaximum: boolean;
  validationMessageAr: string | null;
  activeTier: DownPaymentPrivilegeTier;
  nextTierUpgradeDeltaEGP: number | null;
  nextTierPercent: number | null;
  availablePrograms: Array<FinancingProgramOption & { unlocked: boolean; requiredDownEGP: number }>;
  plans: InstallmentTenurePlan[];
}

export interface InstallmentFaqItem {
  id: string;
  questionAr: string;
  answerAr: string;
}

export function getMinDownPaymentPercent(
  condition: VehicleCondition,
  programId: FinancingProgramId = 'standard'
): number {
  const baseMin = condition === 'new' ? 15 : 20;
  const program = FINANCING_PROGRAMS.find((p) => p.id === programId);
  return Math.max(baseMin, program?.minDownPaymentPercent ?? baseMin);
}

export function getAvailableTenuresMonths(condition: VehicleCondition, year: number): number[] {
  if (condition === 'new' || year >= 2022) {
    return [12, 24, 36, 48, 60, 84];
  }
  if (year >= 2018) {
    return [12, 24, 36, 48, 60];
  }
  return [12, 24, 36, 48];
}

function formatYearsLabelAr(months: number): string {
  switch (months) {
    case 12:
      return 'سنة واحدة (12 شهراً)';
    case 24:
      return 'سنتان (24 شهراً)';
    case 36:
      return '3 سنوات (36 شهراً)';
    case 48:
      return '4 سنوات (48 شهراً)';
    case 60:
      return '5 سنوات (60 شهراً)';
    case 72:
      return '6 سنوات (72 شهراً)';
    case 84:
      return '7 سنوات (84 شهراً)';
    default:
      return `${months} شهراً`;
  }
}

export function resolvePrivilegeTier(downPercent: number): DownPaymentPrivilegeTier {
  if (downPercent >= 50) {
    return {
      id: 'vip',
      minPercent: 50,
      titleAr: 'شريحة النخبة VIP (مقدم 50% فأكثر)',
      badgeAr: 'أعلى امتيازات تمويلية',
      perksAr: [
        'أقل معدل هامش ربح سنوي تفضيلي',
        'إمكانية التقسيط بدون حظر بيع وبدون إثبات دخل',
        'إعفاء ترويجي من المصاريف الإدارية (0 ج.م في العرض التوضيحي)',
      ],
    };
  }
  if (downPercent >= 40) {
    return {
      id: 'fast_track',
      minPercent: 40,
      titleAr: 'شريحة الموافقة السريعة (مقدم 40% – 49%)',
      badgeAr: 'بدون إثبات عمل',
      perksAr: [
        'متاح التقديم بصورة البطاقة الشخصية فقط للمؤهلين',
        'موافقة سريعة خلال 24 ساعة عمل مع هامش ربح مخفض',
        'خيارات مرنة للتأمين وحظر البيع',
      ],
      nextTierPercent: 50,
      nextTierHintAr: 'عند رفع المقدم إلى 50% تفتح شريحة VIP بدون حظر بيع وإعفاء المصاريف الإدارية.',
    };
  }
  if (downPercent >= 30) {
    return {
      id: 'flexible',
      minPercent: 30,
      titleAr: 'شريحة التمويل المرن (مقدم 30% – 39%)',
      badgeAr: 'إجراءات مبسطة',
      perksAr: [
        'قسط شهري متوازن مع تخفيض في معدل الربح السنوي',
        'إمكانية الاكتفاء بكشف حساب بنكي بدون تعقيدات إدارية',
        'متاح التمويل البنكي القياسي أو المرابحة الإسلامية',
      ],
      nextTierPercent: 40,
      nextTierHintAr: 'عند رفع المقدم إلى 40% يفتح برنامج الموافقة السريعة بصورة البطاقة وبدون إثبات عمل.',
    };
  }
  return {
    id: 'starter',
    minPercent: 15,
    titleAr: 'الشريحة القياسية (أقل مقدم متاح)',
    badgeAr: 'أقل سيولة مبدئية',
    perksAr: [
      'احتفظ بسيولتك النقدية وابدأ بأقل مقدم متاح للسيارة',
      'فترات سداد ممتدة لتخفيف قيمة القسط الشهري',
      'يتطلب إثبات دخل (مفردات مرتب أو سجل تجاري / كشف حساب)',
    ],
    nextTierPercent: 30,
    nextTierHintAr: 'عند رفع المقدم إلى 30% تحصل على معدل ربح أقل وإجراءات موافقة أسرع.',
  };
}

export function calculateInstallmentOptions(params: {
  vehiclePriceEGP: number;
  condition: VehicleCondition;
  year: number;
  requestedDownPaymentEGP: number;
  programId?: FinancingProgramId;
}): InstallmentCalculationResult {
  const {
    vehiclePriceEGP,
    condition,
    year,
    requestedDownPaymentEGP,
    programId = 'standard',
  } = params;

  const safePrice = Math.max(100000, Math.round(vehiclePriceEGP));
  const minDownPaymentPercent = getMinDownPaymentPercent(condition, programId);
  const minDownPaymentEGP = Math.round((safePrice * minDownPaymentPercent) / 100);
  const maxDownPaymentEGP = Math.round(safePrice * 0.85);

  const isBelowMinimum = requestedDownPaymentEGP < minDownPaymentEGP;
  const isAboveMaximum = requestedDownPaymentEGP > maxDownPaymentEGP;

  const effectiveDownPaymentEGP = Math.min(
    maxDownPaymentEGP,
    Math.max(minDownPaymentEGP, Math.round(requestedDownPaymentEGP || minDownPaymentEGP))
  );

  const effectiveDownPaymentPercent = Math.round((effectiveDownPaymentEGP / safePrice) * 100);
  const financedPrincipalEGP = Math.max(0, safePrice - effectiveDownPaymentEGP);

  let validationMessageAr: string | null = null;
  if (isBelowMinimum) {
    validationMessageAr = `أقل مقدم متاح لهذا البرنامج هو ${formatPriceEGP(
      minDownPaymentEGP
    )} (${minDownPaymentPercent}%) — تم احتساب الخيارات أدناه على الحد الأدنى المسموح.`;
  } else if (isAboveMaximum) {
    validationMessageAr = `الحد الأقصى للمقدم في حاسبة التقسيط هو ${formatPriceEGP(
      maxDownPaymentEGP
    )} (85% من سعر السيارة).`;
  }

  const activeTier = resolvePrivilegeTier(effectiveDownPaymentPercent);
  const nextTierPercent = activeTier.nextTierPercent ?? null;
  const nextTierUpgradeDeltaEGP = nextTierPercent
    ? Math.max(0, Math.round((safePrice * nextTierPercent) / 100) - effectiveDownPaymentEGP)
    : null;

  const baseConditionMin = condition === 'new' ? 15 : 20;
  const availablePrograms = FINANCING_PROGRAMS.map((prog) => {
    const reqPercent = Math.max(baseConditionMin, prog.minDownPaymentPercent);
    const requiredDownEGP = Math.round((safePrice * reqPercent) / 100);
    return {
      ...prog,
      minDownPaymentPercent: reqPercent,
      requiredDownEGP,
      unlocked: effectiveDownPaymentEGP >= requiredDownEGP,
    };
  });

  const selectedProgram =
    FINANCING_PROGRAMS.find((p) => p.id === programId) ?? FINANCING_PROGRAMS[0];

  // Preferential rate discount as down payment increases; slight adjustment for older used models
  const conditionRateOffset = condition === 'used' ? 0.01 : 0;
  const tierRateDiscount =
    effectiveDownPaymentPercent >= 50
      ? 0.016
      : effectiveDownPaymentPercent >= 40
      ? 0.011
      : effectiveDownPaymentPercent >= 30
      ? 0.006
      : 0;

  const effectiveAnnualRate = Math.max(
    0.098,
    Number(
      (selectedProgram.baseAnnualFlatRate + conditionRateOffset - tierRateDiscount).toFixed(4)
    )
  );

  const adminFeeRate =
    effectiveDownPaymentPercent >= 50 ? 0 : selectedProgram.adminFeePercent;
  const adminFeeEGP = Math.round(financedPrincipalEGP * adminFeeRate);

  const tenures = getAvailableTenuresMonths(condition, year);
  const maxTenure = tenures[tenures.length - 1];

  const plans: InstallmentTenurePlan[] = tenures.map((months) => {
    const years = months / 12;
    const totalProfitEGP = Math.round(financedPrincipalEGP * effectiveAnnualRate * years);
    const totalFinancedPayableEGP = financedPrincipalEGP + totalProfitEGP;
    const monthlyInstallmentEGP = Math.round(totalFinancedPayableEGP / months);

    let badgeAr: string | undefined;
    if (months === 12) badgeAr = 'أقل إجمالي تكلفة';
    else if (months === 60 && maxTenure !== 60) badgeAr = 'الأكثر طلباً';
    else if (months === maxTenure) badgeAr = 'أقل قسط شهري';
    else if (months === 36) badgeAr = 'خطة متوازنة';

    return {
      months,
      yearsLabelAr: formatYearsLabelAr(months),
      badgeAr,
      annualFlatRate: effectiveAnnualRate,
      monthlyInstallmentEGP,
      financedPrincipalEGP,
      totalProfitEGP,
      totalFinancedPayableEGP,
      totalOutOfPocketWithDownEGP:
        effectiveDownPaymentEGP + totalFinancedPayableEGP + adminFeeEGP,
      adminFeeEGP,
    };
  });

  return {
    vehiclePriceEGP: safePrice,
    minDownPaymentPercent,
    minDownPaymentEGP,
    maxDownPaymentEGP,
    requestedDownPaymentEGP,
    effectiveDownPaymentEGP,
    effectiveDownPaymentPercent,
    financedPrincipalEGP,
    isBelowMinimum,
    isAboveMaximum,
    validationMessageAr,
    activeTier,
    nextTierUpgradeDeltaEGP,
    nextTierPercent,
    availablePrograms,
    plans,
  };
}

export function getVehicleQuickInstallmentSummary(
  vehicle: VehicleRecord,
  selectedVariant?: VehicleVariant | null
): {
  basePriceEGP: number;
  minDownPaymentEGP: number;
  minDownPaymentPercent: number;
  lowestMonthlyEGP: number;
  maxMonths: number;
} {
  const firstVariant = selectedVariant ?? vehicle.variants?.[0] ?? null;
  const basePriceEGP =
    firstVariant?.officialPriceEGP ??
    vehicle.priceEGP ??
    vehicle.officialPriceRangeEGP?.[0] ??
    1000000;

  const minDownPaymentPercent = getMinDownPaymentPercent(vehicle.condition, 'standard');
  const defaultCalc = calculateInstallmentOptions({
    vehiclePriceEGP: basePriceEGP,
    condition: vehicle.condition,
    year: vehicle.year,
    requestedDownPaymentEGP:
      firstVariant?.downPaymentEGP ?? Math.round((basePriceEGP * minDownPaymentPercent) / 100),
  });

  const longestPlan = defaultCalc.plans[defaultCalc.plans.length - 1];

  return {
    basePriceEGP,
    minDownPaymentEGP: firstVariant?.downPaymentEGP ?? defaultCalc.minDownPaymentEGP,
    minDownPaymentPercent,
    lowestMonthlyEGP:
      firstVariant?.lowestInstallmentEGP ?? longestPlan?.monthlyInstallmentEGP ?? 0,
    maxMonths: longestPlan?.months ?? 60,
  };
}

export function buildVehicleInstallmentFaqs(
  vehicle: VehicleRecord,
  selectedVariant?: VehicleVariant | null
): InstallmentFaqItem[] {
  const title = `${vehicle.brandAr} ${vehicle.modelAr} ${vehicle.year}`;
  const summary = getVehicleQuickInstallmentSummary(vehicle, selectedVariant);
  const fastTrackDownEGP = Math.round(summary.basePriceEGP * 0.4);
  const vipDownEGP = Math.round(summary.basePriceEGP * 0.5);

  return [
    {
      id: 'min-down-and-monthly',
      questionAr: `كم أقل مقدم وأقل قسط شهري لتقسيط ${title}؟`,
      answerAr: `يبدأ أقل مقدم استرشادي لتقسيط ${title} من ${formatPriceEGP(
        summary.minDownPaymentEGP
      )} (نحو ${summary.minDownPaymentPercent}% من سعر الفئة)، ويبدأ القسط الشهري التقديري من ${formatPriceEGP(
        summary.lowestMonthlyEGP
      )} شهرياً على فترة سداد تصل إلى ${formatNumberAr(
        summary.maxMonths
      )} شهراً. يمكنك تعديل قيمة المقدم في الحاسبة أعلاه لمعاينة كافة البدائل المتاحة فوراً.`,
    },
    {
      id: 'what-if-higher-down',
      questionAr: 'إذا دفعت مقدماً أكبر، ما الخيارات والمزايا الإضافية التي تفتح لي؟',
      answerAr: `كلما ارتفعت نسبة المقدم انخفض مبلغ التمويل وحصلت على شريحة تمويلية أعلى: عند مقدم 30% تنخفض نسبة الربح السنوية وتُبسط الإجراءات؛ وعند مقدم 40% (نحو ${formatPriceEGP(
        fastTrackDownEGP
      )}) يفتح برنامج الموافقة السريعة بصورة البطاقة وبدون إثبات عمل؛ وعند مقدم 50% فأكثر (نحو ${formatPriceEGP(
        vipDownEGP
      )}) تتاح برامج VIP بدون حظر بيع وبإعفاء من المصاريف الإدارية لدى جهات تمويل مختارة.`,
    },
    {
      id: 'required-documents',
      questionAr: 'ما الأوراق المطلوبة لتقسيط السيارة للموظفين وأصحاب الأعمال؟',
      answerAr:
        'للموظفين: صورة بطاقة الرقم القومي سارية + مفردات مرتب حديثة أو كشف حساب بنكي لآخر 6 أشهر. لأصحاب الأعمال والمهن الحرة: صورة البطاقة + سجل تجاري حديث وبطاقة ضريبية أو كشف حساب بنكي. وفي برامج الموافقة السريعة (مقدم 40% فأكثر) يُكتفى بصورة البطاقة الشخصية وإيصال مرافق حديث.',
    },
    {
      id: 'no-sale-ban-and-islamic',
      questionAr: 'هل يتوفر تقسيط بمرابحة إسلامية أو بدون حظر بيع؟',
      answerAr:
        'نعم، نوفر في Luxury GB Auto بالتعاون مع البنوك وشركات التمويل المعتمدة خيار عقود المرابحة الإسلامية بأقساط ثابتة ومعلومة مسبقاً، كما تتوفر أنظمة التقسيط بدون حظر بيع وبدون تأمين إجباري عند سداد مقدم يبدأ من 45% إلى 50% بحسب شروط جهة التمويل.',
    },
    {
      id: 'approval-time-and-tradein',
      questionAr: 'كم تستغرق الموافقة واستلام السيارة؟ وهل يمكن استبدال سيارتي الحالية كمقدم؟',
      answerAr:
        'تصدر الموافقة التمويلية المبدئية عادةً خلال 24 إلى 48 ساعة عمل من استكمال المستندات، ويتم تسليم السيارة من فرع الإسماعيلية أو فرع مدينة نصر فور إنهاء التعاقد. كما يمكنك تقييم سيارتك الحالية في المعرض واحتساب قيمتها بالكامل كدفعة مقدم لتقسيط السيارة الجديدة أو المستعملة.',
    },
    {
      id: 'early-settlement',
      questionAr: 'هل يمكن السداد المبكر للأقساط قبل انتهاء مدة التمويل؟',
      answerAr:
        'نعم، تتيح معظم برامج التمويل البنكي وشركات التمويل إمكانية السداد الكلي أو الجزئي المبكر بعد مرور 6 أشهر من التعاقد، مع إسقاط الجزء الأكبر من عوائد المدة المتبقية وفق لائحة جهة التمويل المختارة.',
    },
  ];
}
