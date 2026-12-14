import type {
  VehiclePriceChangeRecord,
  VehicleRecord,
  VehicleVariant,
} from '../types/vehicle';
import {
  calculateInstallmentOptions,
  getMinDownPaymentPercent,
} from '../utils/installmentCalculator';

const DEMO_PRICE_DISCLAIMER =
  'بيانات الأسعار والتقسيط وتغيرات السوق المعروضة هي بيانات توضيحية استرشادية — يُرجى التواصل مع المعرض لتأكيد العرض التمويلي النهائي.';

const REAL_SHOWROOM_NOTE =
  'السيارة موثقة من معرض Luxury GB Auto الرسمي (@luxurygb1) — أرقام التقسيط وتغيرات الأسعار استرشادية وتُؤكد عند التعاقد.';

function roundTo50(value: number): number {
  return Math.round(value / 50) * 50;
}

function buildAutoPriceHistory(
  vehicleId: string,
  brandAr: string,
  modelAr: string,
  year: number,
  variants: VehicleVariant[]
): VehiclePriceChangeRecord[] {
  const stepUnit =
    (variants[0]?.officialPriceEGP ?? 1000000) >= 3000000
      ? 50000
      : (variants[0]?.officialPriceEGP ?? 1000000) >= 1500000
      ? 25000
      : 15000;

  const smallUnit = Math.round(stepUnit / 3 / 500) * 500 || 5000;
  const discountUnit = stepUnit * 2;

  const targetVariants = variants.slice(0, 3);
  const records: VehiclePriceChangeRecord[] = [];

  // Wave 1: Recent adjustment (2026-10-22) — increase across trims
  targetVariants.forEach((v, idx) => {
    const current = v.officialPriceEGP ?? 1000000;
    const delta = stepUnit;
    records.push({
      id: `${vehicleId}-ph-1-${idx}`,
      variantNameAr: `${brandAr} ${modelAr} ${year} — ${v.nameAr}`,
      previousPriceEGP: current - delta,
      newPriceEGP: current,
      changeAmountEGP: delta,
      dateIso: '2026-10-22',
    });
  });

  // Wave 2: Mid-quarter revision (2026-09-21) — slight upward move
  targetVariants.slice(0, 2).forEach((v, idx) => {
    const afterWave2 = (v.officialPriceEGP ?? 1000000) - stepUnit;
    const prev = afterWave2 - smallUnit;
    records.push({
      id: `${vehicleId}-ph-2-${idx}`,
      variantNameAr: `${brandAr} ${modelAr} ${year} — ${v.nameAr}`,
      previousPriceEGP: prev,
      newPriceEGP: afterWave2,
      changeAmountEGP: smallUnit,
      dateIso: '2026-09-21',
    });
  });

  // Wave 3: Promotional downward price drop (2026-08-18) — green negative change like reference screenshot
  const topVariant = targetVariants[targetVariants.length - 1] ?? targetVariants[0];
  if (topVariant) {
    const baseAfterDrops =
      (topVariant.officialPriceEGP ?? 1000000) - stepUnit - smallUnit;
    const oldBeforeDrop = baseAfterDrops + discountUnit;
    records.push({
      id: `${vehicleId}-ph-3-drop`,
      variantNameAr: `${brandAr} ${modelAr} ${year} — ${topVariant.nameAr}`,
      previousPriceEGP: oldBeforeDrop,
      newPriceEGP: baseAfterDrops,
      changeAmountEGP: -discountUnit,
      dateIso: '2026-08-18',
    });
  }

  return records;
}

function enrichVehicleFinancingData(raw: VehicleRecord): VehicleRecord {
  const basePrice =
    raw.priceEGP ??
    raw.variants?.[0]?.officialPriceEGP ??
    raw.officialPriceRangeEGP?.[0] ??
    1000000;

  const minDownPct = getMinDownPaymentPercent(raw.condition, 'standard');

  // Ensure every vehicle (both new and used) has complete multi-trim or package variants
  const rawVariants: VehicleVariant[] =
    raw.variants && raw.variants.length > 0
      ? raw.variants
      : [
          {
            id: `${raw.id}-standard`,
            nameAr: raw.trim ? `${raw.trim} — استلام فوري` : 'الفئة القياسية المعتمدة',
            nameEn: raw.trim ?? 'Standard Edition',
            officialPriceEGP: basePrice,
            marketPriceRangeEGP: [
              basePrice,
              roundTo50(basePrice * 1.035),
            ],
            transmission: raw.transmission ?? 'أوتوماتيك',
            engine: raw.engineCapacity ?? '1600 سي سي',
            highlightsAr: [
              raw.conditionSummaryAr ?? 'فحص فني معتمد',
              'متاح تقسيط بنكي وشركات تمويل',
            ],
          },
          {
            id: `${raw.id}-plus-pack`,
            nameAr: `${raw.trim ?? 'الفئة الكاملة'} + باقة حماية وصيانة`,
            nameEn: 'Executive Care Package',
            officialPriceEGP: roundTo50(basePrice * 1.04),
            marketPriceRangeEGP: [
              roundTo50(basePrice * 1.035),
              roundTo50(basePrice * 1.065),
            ],
            transmission: raw.transmission ?? 'أوتوماتيك',
            engine: raw.engineCapacity ?? '1600 سي سي',
            highlightsAr: [
              'تأمين وحماية نانو سيراميك',
              'باقة صيانة وتجهيز شامل قبل الاستلام',
            ],
          },
        ];

  const enrichedVariants: VehicleVariant[] = rawVariants.map((variant, idx) => {
    const officialPrice =
      variant.officialPriceEGP ?? roundTo50(basePrice * (1 + idx * 0.06));
    const minDownEGP = roundTo50((officialPrice * minDownPct) / 100);

    const calc = calculateInstallmentOptions({
      vehiclePriceEGP: officialPrice,
      condition: raw.condition,
      year: raw.year,
      requestedDownPaymentEGP: minDownEGP,
    });
    const longestPlan = calc.plans[calc.plans.length - 1];

    const marketLow = variant.marketPriceEGP ?? officialPrice;
    const marketHigh = roundTo50(officialPrice * 1.045);

    return {
      ...variant,
      officialPriceEGP: officialPrice,
      marketPriceEGP: variant.marketPriceEGP ?? roundTo50(officialPrice * 1.025),
      marketPriceRangeEGP:
        variant.marketPriceRangeEGP ??
        (idx === rawVariants.length - 1 ? [marketLow, marketHigh] : null),
      downPaymentEGP: minDownEGP,
      lowestInstallmentEGP: longestPlan?.monthlyInstallmentEGP ?? 15000,
      engine: variant.engine ?? raw.engineCapacity ?? '1600 سي سي',
      transmission: variant.transmission ?? raw.transmission ?? 'أوتوماتيك',
    };
  });

  const officialPrices = enrichedVariants.map((v) => v.officialPriceEGP ?? basePrice);
  const minOfficial = Math.min(...officialPrices);
  const maxOfficial = Math.max(...officialPrices);

  const marketHighValues = enrichedVariants.map(
    (v) => v.marketPriceRangeEGP?.[1] ?? v.marketPriceEGP ?? v.officialPriceEGP ?? basePrice
  );
  const minMarket = Math.min(
    ...enrichedVariants.map(
      (v) => v.marketPriceRangeEGP?.[0] ?? v.marketPriceEGP ?? v.officialPriceEGP ?? basePrice
    )
  );
  const maxMarket = Math.max(...marketHighValues);

  const warranty =
    raw.warranty ??
    (raw.condition === 'new'
      ? '100,000 كم / 5 سنوات'
      : raw.year >= 2023
      ? 'باقي ضمان الوكيل + فحص المعرض المعتمد'
      : 'ضمان فحص فني شامل بالمعرض عند الاستلام');

  const priceHistory =
    raw.priceHistory && raw.priceHistory.length > 0
      ? raw.priceHistory
      : buildAutoPriceHistory(
          raw.id,
          raw.brandAr,
          raw.modelAr,
          raw.year,
          enrichedVariants
        );

  return {
    ...raw,
    priceEGP: raw.priceEGP ?? minOfficial,
    officialPriceRangeEGP:
      raw.officialPriceRangeEGP ?? [minOfficial, maxOfficial],
    marketPriceEGP: raw.marketPriceEGP ?? minMarket,
    marketPriceRangeEGP:
      raw.marketPriceRangeEGP ?? [minMarket, maxMarket],
    warranty,
    variants: enrichedVariants,
    priceHistory,
  };
}

const RAW_VEHICLES_CATALOG: VehicleRecord[] = [
  // =========================================================================
  // USED CARS — REAL @luxurygb1 SHOWROOM VEHICLES
  // =========================================================================
  {
    id: 'mb-c180-amg-2025',
    slug: 'mercedes-benz-c180-amg-2025',
    condition: 'used',
    brand: 'Mercedes-Benz',
    brandAr: 'مرسيدس بنز',
    model: 'C180',
    modelAr: 'C180',
    year: 2025,
    trim: 'AMG Line (استيراد لم ترخص)',
    priceEGP: 3650000,
    bodyType: 'Sedan',
    mileageKm: 20000,
    engineCapacity: '1500 سي سي تيربو',
    transmission: 'أوتوماتيك 9G-TRONIC',
    fuelType: 'بنزين',
    exteriorColor: 'أسود أوبسيديان',
    exteriorColorHex: '#121316',
    interiorColor: 'جلد أسود رياضي',
    warranty: 'ضمان دولي ساري + فحص التوكيل المعتمد',
    conditionSummaryAr: 'فابريكا بالكامل — لم ترخص',
    serviceHistoryAr: 'جميع الصيانات الدورية بالتوكيل',
    availability: 'available',
    featured: true,
    bestSellerDemo: true,
    isRealDealershipShowcase: true,
    showroomOfferNoteAr: 'متاح تقسيط بمقدم يبدأ من 20% أو أنظمة تمويل مرنة بدون حظر بيع',
    dataDisclaimerAr: REAL_SHOWROOM_NOTE,
    images: [
      {
        src: '/images/dealership/c180-2025-real.jpg',
        alt: 'مرسيدس C180 AMG موديل 2025 داخل صالة عرض Luxury GB Auto',
      },
      {
        src: '/images/dealership/showroom-bay-real.jpg',
        alt: 'استوديو العرض الداخلي في Luxury GB Auto',
      },
      {
        src: '/images/demo/interior-luxury-cabin.jpg',
        alt: 'صورة مقصورة جلدية توضيحية للمقارنة',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'صورة مقصورة قيادة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'الحالة القانونية', valueAr: 'استيراد 2025 — لم ترخص' },
      { labelAr: 'حالة الهيكل', valueAr: 'فابريكا بالكامل (ALL FABRIC)' },
      { labelAr: 'سجل الصيانة', valueAr: 'صيانات منتظمة بالتوكيل' },
      { labelAr: 'أنظمة التمويل', valueAr: 'متاح تقسيط بنكي ومرابحة حتى 84 شهراً' },
    ],
    variants: [
      {
        id: 'c180-2025-avantgarde-import',
        nameAr: 'C180 Avantgarde استيراد أوروبي',
        nameEn: 'Avantgarde Import',
        officialPriceEGP: 3480000,
        marketPriceEGP: 3550000,
        transmission: 'أوتوماتيك 9G-TRONIC',
        engine: '1500 سي سي تيربو',
        highlightsAr: ['شاشة MBUX رأسية', 'مصابيح LED High Performance'],
      },
      {
        id: 'c180-2025-amg-line',
        nameAr: 'C180 AMG Line — استيراد لم ترخص',
        nameEn: 'AMG Line Unregistered',
        officialPriceEGP: 3650000,
        marketPriceRangeEGP: [3680000, 3790000],
        transmission: 'أوتوماتيك 9G-TRONIC',
        engine: '1500 سي سي تيربو',
        highlightsAr: ['باقة AMG الرياضية الكاملة', 'سقف بانوراما', 'جنوط AMG 19 بوصة'],
      },
    ],
  },
  {
    id: 'toyota-corolla-p4-2021',
    slug: 'toyota-corolla-p4-2021',
    condition: 'used',
    brand: 'Toyota',
    brandAr: 'تويوتا',
    model: 'Corolla',
    modelAr: 'كورولا',
    year: 2021,
    trim: 'الفئة الرابعة (فتحة سقف)',
    priceEGP: 1180000,
    bodyType: 'Sedan',
    mileageKm: 100000,
    engineCapacity: '1600 سي سي',
    transmission: 'أوتوماتيك CVT',
    fuelType: 'بنزين',
    exteriorColor: 'فضي ميتاليك',
    exteriorColorHex: '#AEB2B8',
    interiorColor: 'أسود / قماش فاخر',
    conditionSummaryAr: 'فابريكا بالكامل',
    serviceHistoryAr: 'جميع الصيانات منتظمة',
    availability: 'available',
    featured: true,
    bestSellerDemo: true,
    isRealDealershipShowcase: true,
    showroomOfferNoteAr: 'متاح تقسيط فوري بمقدم يبدأ من 236,000 ج.م وخيارات حتى 60 شهراً',
    dataDisclaimerAr: REAL_SHOWROOM_NOTE,
    images: [
      {
        src: '/images/dealership/corolla-2021-real.jpg',
        alt: 'تويوتا كورولا الفئة الرابعة 2021 داخل معرض Luxury GB Auto',
      },
      {
        src: '/images/dealership/showroom-bay-real.jpg',
        alt: 'صالة عرض Luxury GB Auto',
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'صورة مقصورة قيادة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'الفئة', valueAr: 'الفئة الرابعة (P4) بفتحة سقف' },
      { labelAr: 'حالة الهيكل', valueAr: 'فابريكا بالكامل (ALL FABRIC)' },
      { labelAr: 'أنظمة التقسيط', valueAr: 'مقدم يبدأ من 20% مع موافقة خلال 24 ساعة' },
    ],
    variants: [
      {
        id: 'corolla-2021-comfort-used',
        nameAr: 'الفئة الثانية Comfort (مرجعي بالسوق)',
        nameEn: 'Comfort 2021',
        officialPriceEGP: 1090000,
        marketPriceEGP: 1115000,
        transmission: 'أوتوماتيك CVT',
        engine: '1600 سي سي',
        highlightsAr: ['مثبت سرعة', 'حساسات ركن', 'جنوط رياضية'],
      },
      {
        id: 'corolla-2021-p4-sunroof',
        nameAr: 'الفئة الرابعة Elegance بفتحة سقف (المعروضة)',
        nameEn: 'Elegance P4 Sunroof',
        officialPriceEGP: 1180000,
        marketPriceRangeEGP: [1180000, 1235000],
        transmission: 'أوتوماتيك CVT',
        engine: '1600 سي سي',
        highlightsAr: ['فتحة سقف كهربائية', 'بصمة دخول وتشغيل', 'شاشة ومثبت سرعة'],
      },
    ],
  },
  {
    id: 'nissan-juke-topline-2015',
    slug: 'nissan-juke-top-line-2015',
    condition: 'used',
    brand: 'Nissan',
    brandAr: 'نيسان',
    model: 'Juke',
    modelAr: 'جوك',
    year: 2015,
    trim: 'Top Line',
    priceEGP: 690000,
    bodyType: 'SUV',
    mileageKm: 170000,
    engineCapacity: '1600 سي سي',
    transmission: 'أوتوماتيك CVT',
    fuelType: 'بنزين',
    exteriorColor: 'أسود لامع',
    exteriorColorHex: '#151518',
    conditionSummaryAr: 'فابريكا بالكامل',
    serviceHistoryAr: 'تمت جميع الصيانات',
    availability: 'available',
    featured: false,
    bestSellerDemo: true,
    isRealDealershipShowcase: true,
    showroomOfferNoteAr: 'متاح نظام تقسيط مرن بمقدم يبدأ من 138,000 ج.م وحتى 48 شهراً',
    dataDisclaimerAr: REAL_SHOWROOM_NOTE,
    images: [
      {
        src: '/images/dealership/juke-2015-real.jpg',
        alt: 'نيسان جوك Top Line 2015 في صالة Luxury GB Auto',
      },
      {
        src: '/images/dealership/showroom-exterior-real.jpg',
        alt: 'واجهة معرض Luxury GB Auto',
      },
    ],
    specs: [
      { labelAr: 'الفئة', valueAr: 'Top Line أعلى فئة' },
      { labelAr: 'حالة الهيكل', valueAr: 'فابريكا بالكامل' },
      { labelAr: 'خيارات التقسيط', valueAr: 'متاح تقسيط حتى 4 سنوات' },
    ],
  },
  {
    id: 'seat-ibiza-ref-2020',
    slug: 'seat-ibiza-reference-2020',
    condition: 'used',
    brand: 'SEAT',
    brandAr: 'سيات',
    model: 'Ibiza',
    modelAr: 'إيبيزا',
    year: 2020,
    trim: 'Reference',
    priceEGP: 760000,
    bodyType: 'Hatchback',
    mileageKm: 170000,
    engineCapacity: '1600 سي سي',
    transmission: 'أوتوماتيك',
    fuelType: 'بنزين',
    exteriorColor: 'رمادي معدني داكن',
    exteriorColorHex: '#3B3F46',
    conditionSummaryAr: 'فابريكا بالكامل',
    serviceHistoryAr: 'جميع الصيانات منجزة',
    availability: 'available',
    featured: false,
    bestSellerDemo: false,
    isRealDealershipShowcase: true,
    showroomOfferNoteAr: 'تقسيط يبدأ من مقدم 152,000 ج.م مع خطط سداد حتى 60 شهراً',
    dataDisclaimerAr: REAL_SHOWROOM_NOTE,
    images: [
      {
        src: '/images/dealership/ibiza-2020-real.jpg',
        alt: 'سيات إيبيزا 2020 في صالة Luxury GB Auto',
      },
      {
        src: '/images/dealership/showroom-bay-real.jpg',
        alt: 'معرض Luxury GB Auto الداخلي',
      },
    ],
    specs: [
      { labelAr: 'الفئة', valueAr: 'Reference' },
      { labelAr: 'حالة الهيكل', valueAr: 'فابريكا بالكامل (ALL FABRIC)' },
      { labelAr: 'العداد', valueAr: '170,000 كم' },
    ],
  },
  {
    id: 'vw-golf-mk6-2012',
    slug: 'volkswagen-golf-mk6-2012',
    condition: 'used',
    brand: 'Volkswagen',
    brandAr: 'فولكس فاجن',
    model: 'Golf',
    modelAr: 'جولف',
    year: 2012,
    trim: 'Move Edition (2000T CCZ)',
    priceEGP: 840000,
    bodyType: 'Hatchback',
    mileageKm: 155000,
    engineCapacity: '2000 سي سي تيربو',
    transmission: 'أوتوماتيك DSG',
    fuelType: 'بنزين',
    exteriorColor: 'أبيض',
    exteriorColorHex: '#ECECE8',
    conditionSummaryAr: 'فابريكا بالكامل',
    serviceHistoryAr: 'جميع الصيانات منتظمة',
    availability: 'available',
    featured: false,
    bestSellerDemo: false,
    isRealDealershipShowcase: true,
    showroomOfferNoteAr: 'متاح تقسيط مباشر وبنكي بمقدم يبدأ من 168,000 ج.م',
    dataDisclaimerAr: REAL_SHOWROOM_NOTE,
    images: [
      {
        src: '/images/dealership/golf-2012-real.jpg',
        alt: 'فولكس فاجن جولف Mk6 Move Edition 2012 في المعرض',
      },
      {
        src: '/images/dealership/showroom-bay-real.jpg',
        alt: 'استوديو Luxury GB Auto',
      },
    ],
    specs: [
      { labelAr: 'المحرك', valueAr: '2000T CCZ' },
      { labelAr: 'حالة الهيكل', valueAr: 'فابريكا بالكامل' },
      { labelAr: 'الصيانة', valueAr: 'جميع الصيانات منجزة' },
    ],
  },
  {
    id: 'seat-leon-fr-2020',
    slug: 'seat-leon-fr-beats-2020',
    condition: 'used',
    brand: 'SEAT',
    brandAr: 'سيات',
    model: 'Leon',
    modelAr: 'ليون',
    year: 2020,
    trim: 'FR & Beats (أعلى فئة)',
    priceEGP: 1150000,
    bodyType: 'Hatchback',
    mileageKm: 92000,
    engineCapacity: '1400 سي سي تيربو',
    transmission: 'أوتوماتيك',
    fuelType: 'بنزين',
    exteriorColor: 'أزرق رياضي',
    exteriorColorHex: '#183C85',
    conditionSummaryAr: 'فابريكا — أعلى فئة',
    availability: 'available',
    featured: true,
    bestSellerDemo: false,
    isRealDealershipShowcase: true,
    showroomOfferNoteAr: 'متوفرة بأعلى فئة FR ونظام صوت Beats — تقسيط بمقدم يبدأ من 230,000 ج.م',
    dataDisclaimerAr: REAL_SHOWROOM_NOTE,
    images: [
      {
        src: '/images/dealership/leon-blue-real.jpg',
        alt: 'سيات ليون FR الزرقاء في صالة عرض Luxury GB Auto',
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'صورة مقصورة قيادة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'الفئة', valueAr: 'FR & Beats أعلى فئة' },
      { labelAr: 'الإضاءة', valueAr: 'مصابيح أمامية LED كاملة' },
    ],
  },
  {
    id: 'bmw-320i-f30-2019',
    slug: 'bmw-320i-f30-2019',
    condition: 'used',
    brand: 'BMW',
    brandAr: 'بي إم دبليو',
    model: '320i',
    modelAr: 'الفئة الثالثة',
    year: 2019,
    trim: 'F30 Luxury',
    priceEGP: 1950000,
    bodyType: 'Sedan',
    mileageKm: 88000,
    engineCapacity: '2000 سي سي تيربو',
    transmission: 'أوتوماتيك 8 سرعات',
    fuelType: 'بنزين',
    exteriorColor: 'أسود معدني',
    exteriorColorHex: '#16161A',
    conditionSummaryAr: 'حالة ممتازة — فابريكا',
    availability: 'available',
    featured: true,
    bestSellerDemo: true,
    isRealDealershipShowcase: true,
    showroomOfferNoteAr: 'متاح جميع أنظمة التقسيط البنكي والمرابحة بمقدم يبدأ من 390,000 ج.م',
    dataDisclaimerAr: REAL_SHOWROOM_NOTE,
    images: [
      {
        src: '/images/dealership/bmw-3series-real.jpg',
        alt: 'بي إم دبليو الفئة الثالثة سوداء في Luxury GB Auto',
      },
      {
        src: '/images/demo/interior-luxury-cabin.jpg',
        alt: 'صورة مقصورة جلدية توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'الطراز', valueAr: 'BMW 3-Series (F30)' },
      { labelAr: 'خيارات الدفع', valueAr: 'كاش أو تقسيط حتى 60 شهراً' },
    ],
  },
  {
    id: 'mb-cla200-used-2022',
    slug: 'mercedes-benz-cla200-2022',
    condition: 'used',
    brand: 'Mercedes-Benz',
    brandAr: 'مرسيدس بنز',
    model: 'CLA 200',
    modelAr: 'CLA 200 كوبيه رباعي الأبواب',
    year: 2022,
    trim: 'Progressive',
    priceEGP: 2850000,
    bodyType: 'Coupe',
    mileageKm: 45000,
    engineCapacity: '1332 سي سي تيربو',
    transmission: 'أوتوماتيك 7G-DCT',
    fuelType: 'بنزين',
    exteriorColor: 'أسود ليلي',
    exteriorColorHex: '#121315',
    conditionSummaryAr: 'فابريكا بالكامل',
    availability: 'available',
    featured: false,
    bestSellerDemo: false,
    isRealDealershipShowcase: true,
    showroomOfferNoteAr: 'تقسيط مرن حتى 84 شهراً بمقدم يبدأ من 570,000 ج.م',
    dataDisclaimerAr: REAL_SHOWROOM_NOTE,
    images: [
      {
        src: '/images/dealership/mercedes-sedan-real.jpg',
        alt: 'مرسيدس بنز سوداء في صالة عرض Luxury GB Auto',
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'صورة مقصورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'النمط', valueAr: 'كوبيه ديناميكي (C118)' },
      { labelAr: 'نظام المعلومات', valueAr: 'MBUX بشاشتين رقميتين' },
    ],
  },
  {
    id: 'kia-carens-used-2023',
    slug: 'kia-carens-used-2023',
    condition: 'used',
    brand: 'Kia',
    brandAr: 'كيا',
    model: 'Carens',
    modelAr: 'كارينز',
    year: 2023,
    trim: 'Highline 7-Seater',
    priceEGP: 1380000,
    bodyType: 'MPV',
    mileageKm: 38000,
    engineCapacity: '1500 سي سي',
    transmission: 'أوتوماتيك CVT',
    fuelType: 'بنزين',
    exteriorColor: 'فضي جرافيت',
    exteriorColorHex: '#7A7E85',
    interiorColor: 'أسود / بيج',
    warranty: 'باقي ضمان الوكيل (100,000 كم / 5 سنوات)',
    conditionSummaryAr: 'فابريكا بالكامل — 7 مقاعد',
    serviceHistoryAr: 'صيانات التوكيل منتظمة',
    availability: 'available',
    featured: false,
    bestSellerDemo: false,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'متاح تقسيط عائلي مرن بمقدم يبدأ من 276,000 ج.م',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/mpv-family-new.jpg',
        alt: 'سيارة MPV عائلية 7 مقاعد — صورة عرض توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-luxury-cabin.jpg',
        alt: 'مقصورة ركاب فسيحة — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'عدد المقاعد', valueAr: '7 مقاعد عائلية مريحة' },
      { labelAr: 'حالة الهيكل', valueAr: 'فابريكا بالكامل' },
    ],
  },
  {
    id: 'mb-v250-used-2022',
    slug: 'mercedes-benz-v250-used-2022',
    condition: 'used',
    brand: 'Mercedes-Benz',
    brandAr: 'مرسيدس بنز',
    model: 'V 250',
    modelAr: 'V 250 تنفيذية',
    year: 2022,
    trim: 'Avantgarde VIP',
    priceEGP: 4250000,
    bodyType: 'Mini Van',
    mileageKm: 52000,
    engineCapacity: '2000 سي سي تيربو',
    transmission: 'أوتوماتيك 9G-TRONIC',
    fuelType: 'بنزين',
    exteriorColor: 'أسود أوبسيديان',
    exteriorColorHex: '#101013',
    interiorColor: 'جلد أسود فاخر',
    conditionSummaryAr: 'حالة تنفيذية ممتازة',
    serviceHistoryAr: 'صيانات توكيل موثقة',
    availability: 'available',
    featured: false,
    bestSellerDemo: false,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'تمويل الشركات والأفراد بمقدم يبدأ من 850,000 ج.م',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/minivan-vip-new.jpg',
        alt: 'ميني فان تنفيذي أسود — صورة عرض توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-luxury-cabin.jpg',
        alt: 'مقاعد جلد فاخرة — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'التجهيز الداخلي', valueAr: 'مقاعد VIP قابلة للتعديل + أبواب كهربائية' },
      { labelAr: 'حالة الهيكل', valueAr: 'فابريكا بالكامل' },
    ],
  },

  // =========================================================================
  // BRAND NEW CARS — DEMO INVENTORY WITH FULL VARIANTS & FINANCING
  // =========================================================================
  {
    id: 'toyota-corolla-2027-new',
    slug: 'toyota-corolla-2027-new',
    condition: 'new',
    brand: 'Toyota',
    brandAr: 'تويوتا',
    model: 'Corolla',
    modelAr: 'كورولا',
    year: 2027,
    trim: 'تشكيلة الفئات الثلاث',
    priceEGP: 1350000,
    officialPriceRangeEGP: [1350000, 1620000],
    marketPriceRangeEGP: [1365000, 1675000],
    bodyType: 'Sedan',
    mileageKm: 0,
    engineCapacity: '1600 سي سي Dual VVT-i',
    transmission: 'أوتوماتيك CVT',
    fuelType: 'بنزين',
    exteriorColor: 'أبيض لؤلؤي',
    exteriorColorHex: '#EFECE6',
    interiorColor: 'بيج / أسود',
    warranty: '150,000 كم / 5 سنوات',
    conditionSummaryAr: 'جديدة كلياً — زيرو',
    availability: 'available',
    featured: true,
    bestSellerDemo: true,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'متاح تقسيط زيرو بمقدم يبدأ من 15% (202,500 ج.م) وحتى 7 سنوات',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/sedan-new-white.jpg',
        alt: 'تويوتا كورولا 2027 الجديدة باللون الأبيض اللؤلؤي — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'مقصورة القيادة الحديثة — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-luxury-cabin.jpg',
        alt: 'المقصورة الداخلية — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'القوة الحصانية', valueAr: '120 حصان' },
      { labelAr: 'أنظمة الأمان', valueAr: 'وسائد هوائية متعددة + ABS + EBD + ثبات إلكتروني' },
      { labelAr: 'الشاشة الوسطية', valueAr: 'شاشة لمس ذكية مع دعم Apple CarPlay' },
    ],
    variants: [
      {
        id: 'corolla-2027-active',
        nameAr: 'اتوماتيك / Active — الفئة الأولى',
        nameEn: 'Active AT',
        officialPriceEGP: 1350000,
        marketPriceEGP: 1365000,
        transmission: 'أوتوماتيك CVT',
        engine: '1600 سي سي',
        highlightsAr: ['جنوط 16 بوصة', 'تكييف رقمي', 'كاميرا خلفية'],
      },
      {
        id: 'corolla-2027-comfort',
        nameAr: 'اتوماتيك / Comfort — الفئة الثانية',
        nameEn: 'Comfort AT',
        officialPriceEGP: 1475000,
        marketPriceEGP: 1510000,
        transmission: 'أوتوماتيك CVT',
        engine: '1600 سي سي',
        highlightsAr: ['مصابيح LED كاملة', 'حساسات أمامية وخلفية', 'مثبت سرعة'],
      },
      {
        id: 'corolla-2027-elegance',
        nameAr: 'اتوماتيك / Elegance — الفئة الثالثة فتحة سقف',
        nameEn: 'Elegance Sunroof',
        officialPriceEGP: 1620000,
        marketPriceRangeEGP: [1645000, 1675000],
        transmission: 'أوتوماتيك CVT',
        engine: '1600 سي سي',
        highlightsAr: ['فتحة سقف', 'فرش جلد جزئي', 'عدادات رقمية بالكامل'],
      },
    ],
  },
  {
    id: 'mb-glc300-2026-new',
    slug: 'mercedes-benz-glc300-2026-new',
    condition: 'new',
    brand: 'Mercedes-Benz',
    brandAr: 'مرسيدس بنز',
    model: 'GLC 300',
    modelAr: 'GLC 300 4MATIC',
    year: 2026,
    trim: 'AMG Line',
    priceEGP: 4900000,
    officialPriceRangeEGP: [4900000, 5200000],
    marketPriceRangeEGP: [5020000, 5380000],
    bodyType: 'SUV',
    mileageKm: 0,
    engineCapacity: '2000 سي سي Mild Hybrid',
    transmission: 'أوتوماتيك 9G-TRONIC',
    fuelType: 'بنزين هايبرد خفيف',
    exteriorColor: 'أسود أوبسيديان',
    exteriorColorHex: '#111215',
    interiorColor: 'جلد نابا أسود',
    warranty: 'ضمان دولي سنتان مفتوح الكيلومترات',
    conditionSummaryAr: 'زيرو — دفع رباعي 4MATIC',
    availability: 'available',
    featured: true,
    bestSellerDemo: true,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'برامج تمويل VIP بدون حظر بيع وبمقدم يبدأ من 15%',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/suv-luxury-new.jpg',
        alt: 'مرسيدس بنز GLC 300 الجديدة داخل صالة العرض — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-luxury-cabin.jpg',
        alt: 'مقصورة جلد نابا الفاخرة — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'قمرة القيادة الرقمية — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'نظام الدفع', valueAr: 'دفع رباعي دائم 4MATIC' },
      { labelAr: 'القوة الحصانية', valueAr: '258 حصان + دعم هجين' },
      { labelAr: 'الإضاءة', valueAr: 'DIGITAL LIGHT متكيفة' },
    ],
    variants: [
      {
        id: 'glc300-avantgarde',
        nameAr: 'اتوماتيك / Avantgarde 4MATIC',
        nameEn: 'Avantgarde',
        officialPriceEGP: 4900000,
        marketPriceEGP: 5020000,
        transmission: 'أوتوماتيك 9G-TRONIC',
        engine: '2000 سي سي تيربو',
        highlightsAr: ['سقف بانوراما', 'كاميرا 360 درجة'],
      },
      {
        id: 'glc300-amg',
        nameAr: 'اتوماتيك / AMG Line Night Package',
        nameEn: 'AMG Line',
        officialPriceEGP: 5200000,
        marketPriceRangeEGP: [5300000, 5380000],
        transmission: 'أوتوماتيك 9G-TRONIC',
        engine: '2000 سي سي تيربو',
        highlightsAr: ['باقة AMG الخارجية والداخلية', 'نظام صوت Burmester', 'جنوط 20 بوصة'],
      },
    ],
  },
  {
    id: 'bmw-420i-coupe-2026-new',
    slug: 'bmw-420i-coupe-2026-new',
    condition: 'new',
    brand: 'BMW',
    brandAr: 'بي إم دبليو',
    model: '420i',
    modelAr: '420i كوبيه',
    year: 2026,
    trim: 'M Sport Coupe',
    priceEGP: 3950000,
    officialPriceRangeEGP: [3950000, 4150000],
    marketPriceRangeEGP: [4020000, 4280000],
    bodyType: 'Coupe',
    mileageKm: 0,
    engineCapacity: '2000 سي سي TwinPower Turbo',
    transmission: 'أوتوماتيك 8 سرعات Steptronic',
    fuelType: 'بنزين',
    exteriorColor: 'ذهبي شامبين ميتاليك',
    exteriorColorHex: '#C5AE74',
    interiorColor: 'جلد أسود بتطريز فاخر',
    warranty: '150,000 كم / 5 سنوات',
    conditionSummaryAr: 'زيرو — كوبيه رياضي',
    availability: 'available',
    featured: true,
    bestSellerDemo: false,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'متاح تقسيط بمقدم يبدأ من 592,500 ج.م أو برامج بدون إثبات عمل',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/coupe-champagne-new.jpg',
        alt: 'بي إم دبليو 420i كوبيه باللون الذهبي الشامبين — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'مقصورة القيادة الرياضية — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'التسارع (0-100)', valueAr: '7.5 ثانية' },
      { labelAr: 'المقصورة', valueAr: 'BMW Curved Display + إضاءة محيطية' },
    ],
    variants: [
      {
        id: 'bmw420i-sport',
        nameAr: 'اتوماتيك / Sport Line Coupe',
        nameEn: 'Sport Line',
        officialPriceEGP: 3950000,
        marketPriceEGP: 4020000,
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '2000 سي سي تيربو',
        highlightsAr: ['مقاعد رياضية جلدية', 'شاشة BMW المنحنية'],
      },
      {
        id: 'bmw420i-msport',
        nameAr: 'اتوماتيك / M Sport Pro Package',
        nameEn: 'M Sport',
        officialPriceEGP: 4150000,
        marketPriceRangeEGP: [4220000, 4280000],
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '2000 سي سي تيربو',
        highlightsAr: ['باقة M الإيروديناميكية', 'تعليق M الرياضي', 'نظام صوت Harman Kardon'],
      },
    ],
  },
  {
    id: 'hyundai-tucson-2026-new',
    slug: 'hyundai-tucson-nx4-2026-new',
    condition: 'new',
    brand: 'Hyundai',
    brandAr: 'هيونداي',
    model: 'Tucson',
    modelAr: 'توسان',
    year: 2026,
    trim: 'NX4 Facelift',
    priceEGP: 1850000,
    officialPriceRangeEGP: [1850000, 2290000],
    marketPriceRangeEGP: [1885000, 2365000],
    bodyType: 'SUV',
    mileageKm: 0,
    engineCapacity: '1600 سي سي تيربو GDI',
    transmission: 'أوتوماتيك 7DCT',
    fuelType: 'بنزين',
    exteriorColor: 'أسود لامع',
    exteriorColorHex: '#18181C',
    warranty: '100,000 كم / 5 سنوات',
    conditionSummaryAr: 'جديدة — الشكل المحسن',
    availability: 'available',
    featured: false,
    bestSellerDemo: true,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'تقسيط يبدأ من مقدم 277,500 ج.م على 4 فئات متنوعة',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/suv-luxury-new.jpg',
        alt: 'هيونداي توسان 2026 الجديدة — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'شاشة المقصورة الوسطية — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'القوة الحصانية', valueAr: '180 حصان' },
      { labelAr: 'نظام الترفيه', valueAr: 'شاشتان بانوراميتان متصلتان 12.3 بوصة' },
    ],
    variants: [
      {
        id: 'tucson-blaze',
        nameAr: 'اتوماتيك / Blaze Turbo',
        nameEn: 'Blaze',
        officialPriceEGP: 1850000,
        marketPriceEGP: 1885000,
        transmission: 'أوتوماتيك 7DCT',
        engine: '1600 سي سي تيربو',
        highlightsAr: ['شاشة بانورامية 12.3 بوصة', 'شاحن لاسلكي'],
      },
      {
        id: 'tucson-redline',
        nameAr: 'اتوماتيك / Redline Panorama',
        nameEn: 'Redline',
        officialPriceEGP: 1980000,
        marketPriceEGP: 2030000,
        transmission: 'أوتوماتيك 7DCT',
        engine: '1600 سي سي تيربو',
        highlightsAr: ['سقف بانوراما', 'جنوط 19 بوصة', 'إضاءة محيطية'],
      },
      {
        id: 'tucson-limited',
        nameAr: 'اتوماتيك / Limited AWD أعلى فئة',
        nameEn: 'Limited',
        officialPriceEGP: 2290000,
        marketPriceRangeEGP: [2325000, 2365000],
        transmission: 'أوتوماتيك 7DCT',
        engine: '1600 سي سي تيربو',
        highlightsAr: ['كاميرات 360 درجة', 'مقاعد جلد تبريد وتدفئة', 'أنظمة قيادة ذكية ADAS'],
      },
    ],
  },
  {
    id: 'vw-golf-gti-2026-new',
    slug: 'volkswagen-golf-2026-new',
    condition: 'new',
    brand: 'Volkswagen',
    brandAr: 'فولكس فاجن',
    model: 'Golf',
    modelAr: 'جولف',
    year: 2026,
    trim: 'Life / R-Line',
    priceEGP: 1790000,
    officialPriceRangeEGP: [1790000, 1990000],
    marketPriceRangeEGP: [1825000, 2060000],
    bodyType: 'Hatchback',
    mileageKm: 0,
    engineCapacity: '1400 سي سي TSI',
    transmission: 'أوتوماتيك 8 سرعات',
    fuelType: 'بنزين',
    exteriorColor: 'رمادي جرافيت',
    exteriorColorHex: '#3C4047',
    warranty: '100,000 كم / 5 سنوات',
    conditionSummaryAr: 'جديدة كلياً — زيرو',
    availability: 'available',
    featured: true,
    bestSellerDemo: false,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'تقسيط أوروبي مرن بمقدم يبدأ من 15% (268,500 ج.م)',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/hatchback-sport-new.jpg',
        alt: 'فولكس فاجن جولف 2026 هاتشباك — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'مقصورة القيادة الرقمية — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'القوة الحصانية', valueAr: '150 حصان' },
      { labelAr: 'المقصورة', valueAr: 'Digital Cockpit Pro + إضاءة 30 لون' },
    ],
    variants: [
      {
        id: 'golf-life',
        nameAr: 'اتوماتيك / Life TSI',
        nameEn: 'Life',
        officialPriceEGP: 1790000,
        marketPriceEGP: 1825000,
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '1400 سي سي TSI',
        highlightsAr: ['Digital Cockpit Pro', 'مصابيح LED Plus'],
      },
      {
        id: 'golf-rline',
        nameAr: 'اتوماتيك / R-Line Sport',
        nameEn: 'R-Line',
        officialPriceEGP: 1990000,
        marketPriceRangeEGP: [2025000, 2060000],
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '1400 سي سي TSI',
        highlightsAr: ['باقة R-Line الرياضية', 'فتحة سقف بانورامية', 'مقاعد رياضية'],
      },
    ],
  },
  {
    id: 'kia-carnival-2026-new',
    slug: 'kia-carnival-2026-new',
    condition: 'new',
    brand: 'Kia',
    brandAr: 'كيا',
    model: 'Carnival',
    modelAr: 'كارنيفال',
    year: 2026,
    trim: 'Signature 7-Seat',
    priceEGP: 2750000,
    officialPriceRangeEGP: [2750000, 3100000],
    marketPriceRangeEGP: [2810000, 3190000],
    bodyType: 'MPV',
    mileageKm: 0,
    engineCapacity: '3500 سي سي V6 / هايبرد',
    transmission: 'أوتوماتيك 8 سرعات',
    fuelType: 'بنزين',
    exteriorColor: 'فضي معدني',
    exteriorColorHex: '#92969E',
    warranty: '100,000 كم / 5 سنوات',
    conditionSummaryAr: 'زيرو — MPV فاخرة',
    availability: 'available',
    featured: false,
    bestSellerDemo: true,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'متاح تقسيط عائلي وتنفيذي بمقدم يبدأ من 412,500 ج.م',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/mpv-family-new.jpg',
        alt: 'كيا كارنيفال 2026 MPV الفاخرة — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-luxury-cabin.jpg',
        alt: 'مقاعد رحبة للركاب — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'سعة الركاب', valueAr: '7 إلى 8 مقاعد مستقلة' },
      { labelAr: 'الأبواب', valueAr: 'أبواب منزلقة كهربائياً بالاستشعار الذكي' },
    ],
    variants: [
      {
        id: 'carnival-ex',
        nameAr: 'اتوماتيك / EX Smart 8-Seater',
        nameEn: 'EX',
        officialPriceEGP: 2750000,
        marketPriceEGP: 2810000,
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '3500 سي سي V6',
        highlightsAr: ['أبواب كهربائية ذكية', '8 مقاعد عائلية'],
      },
      {
        id: 'carnival-signature',
        nameAr: 'اتوماتيك / Signature VIP Lounge',
        nameEn: 'Signature',
        officialPriceEGP: 3100000,
        marketPriceRangeEGP: [3150000, 3190000],
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '3500 سي سي V6',
        highlightsAr: ['مقاعد استرخاء VIP', 'فتحتا سقف', 'نظام صوت Bose'],
      },
    ],
  },
  {
    id: 'mb-vclass-2026-new',
    slug: 'mercedes-benz-v-class-2026-new',
    condition: 'new',
    brand: 'Mercedes-Benz',
    brandAr: 'مرسيدس بنز',
    model: 'V-Class',
    modelAr: 'V-Class التنفيذية',
    year: 2026,
    trim: 'Exclusive Long',
    priceEGP: 5500000,
    officialPriceRangeEGP: [5500000, 6100000],
    marketPriceRangeEGP: [5600000, 6280000],
    bodyType: 'Mini Van',
    mileageKm: 0,
    engineCapacity: '2000 سي سي تيربو',
    transmission: 'أوتوماتيك 9G-TRONIC',
    fuelType: 'بنزين',
    exteriorColor: 'أسود أوبسيديان',
    exteriorColorHex: '#0F1012',
    interiorColor: 'نابا بيج / أسود',
    warranty: 'ضمان دولي سنتان مفتوح الكيلومترات',
    conditionSummaryAr: 'زيرو — VIP تنفيذية',
    availability: 'inquiry',
    featured: true,
    bestSellerDemo: false,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'برامج تمويل شركات ورجال أعمال بمقدم يبدأ من 15%',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/minivan-vip-new.jpg',
        alt: 'مرسيدس V-Class 2026 التنفيذية — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-luxury-cabin.jpg',
        alt: 'مقصورة VIP تنفيذية — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'تصميم الصالون', valueAr: 'مقاعد كابتن تنفيذية مع طاولة قابلة للطي' },
      { labelAr: 'الترفيه', valueAr: 'نظام MBUX وإضاءة محيطية 64 لوناً' },
    ],
    variants: [
      {
        id: 'vclass-avantgarde-2026',
        nameAr: 'اتوماتيك / V 300 Avantgarde',
        nameEn: 'Avantgarde',
        officialPriceEGP: 5500000,
        marketPriceEGP: 5600000,
        transmission: 'أوتوماتيك 9G-TRONIC',
        engine: '2000 سي سي تيربو',
        highlightsAr: ['أبواب منزلقة مزدوجة', 'مقاعد جلد لوغانو'],
      },
      {
        id: 'vclass-exclusive-long-2026',
        nameAr: 'اتوماتيك / V 300 Exclusive Long VIP',
        nameEn: 'Exclusive Long',
        officialPriceEGP: 6100000,
        marketPriceRangeEGP: [6190000, 6280000],
        transmission: 'أوتوماتيك 9G-TRONIC',
        engine: '2000 سي سي تيربو',
        highlightsAr: ['مقاعد مساج VIP', 'سقف بانوراما', 'نظام صوت Burmester المحيطي'],
      },
    ],
  },
  {
    id: 'audi-a5-coupe-2026-new',
    slug: 'audi-a5-s-line-2026-new',
    condition: 'new',
    brand: 'Audi',
    brandAr: 'أودي',
    model: 'A5',
    modelAr: 'A5 كوبيه',
    year: 2026,
    trim: 'S-Line',
    priceEGP: 3690000,
    officialPriceRangeEGP: [3690000, 3950000],
    marketPriceRangeEGP: [3750000, 4080000],
    bodyType: 'Coupe',
    mileageKm: 0,
    engineCapacity: '2000 سي سي TFSI',
    transmission: 'أوتوماتيك S-Tronic',
    fuelType: 'بنزين',
    exteriorColor: 'ذهبي شامبين',
    exteriorColorHex: '#BFA76F',
    warranty: '100,000 كم / 3 سنوات',
    conditionSummaryAr: 'زيرو — باقة S-Line',
    availability: 'available',
    featured: false,
    bestSellerDemo: false,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'متاح تقسيط بمقدم يبدأ من 553,500 ج.م أو مرابحة إسلامية',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/coupe-champagne-new.jpg',
        alt: 'أودي A5 S-Line 2026 — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'لوحة القيادة الرقمية — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'المصابيح', valueAr: 'Matrix LED مع إشارات ديناميكية' },
      { labelAr: 'لوحة العدادات', valueAr: 'Audi Virtual Cockpit Plus' },
    ],
    variants: [
      {
        id: 'audi-a5-advanced',
        nameAr: 'اتوماتيك / 40 TFSI Advanced',
        nameEn: 'Advanced',
        officialPriceEGP: 3690000,
        marketPriceEGP: 3750000,
        transmission: 'أوتوماتيك S-Tronic',
        engine: '2000 سي سي TFSI',
        highlightsAr: ['Audi Virtual Cockpit', 'مصابيح LED متكيفة'],
      },
      {
        id: 'audi-a5-sline',
        nameAr: 'اتوماتيك / 40 TFSI S-Line Plus',
        nameEn: 'S-Line Plus',
        officialPriceEGP: 3950000,
        marketPriceRangeEGP: [4010000, 4080000],
        transmission: 'أوتوماتيك S-Tronic',
        engine: '2000 سي سي TFSI',
        highlightsAr: ['باقة S-Line الرياضية', 'مصابيح Matrix LED', 'نظام Bang & Olufsen'],
      },
    ],
  },
  {
    id: 'skoda-octavia-2026-new',
    slug: 'skoda-octavia-a8-2026-new',
    condition: 'new',
    brand: 'Skoda',
    brandAr: 'سكودا',
    model: 'Octavia',
    modelAr: 'أوكتافيا A8',
    year: 2026,
    trim: 'Ambition / Style',
    priceEGP: 1590000,
    officialPriceRangeEGP: [1590000, 1980000],
    marketPriceRangeEGP: [1620000, 2045000],
    bodyType: 'Sedan',
    mileageKm: 0,
    engineCapacity: '1400 سي سي TSI',
    transmission: 'أوتوماتيك 8 سرعات',
    fuelType: 'بنزين',
    exteriorColor: 'أبيض لؤلؤي',
    exteriorColorHex: '#EAE8E2',
    warranty: '100,000 كم / 5 سنوات',
    conditionSummaryAr: 'زيرو — أوروبية اعتمادية',
    availability: 'available',
    featured: false,
    bestSellerDemo: true,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'تقسيط يبدأ من مقدم 238,500 ج.م على 3 فئات متوفرة',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/sedan-new-white.jpg',
        alt: 'سكودا أوكتافيا 2026 الجديدة — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'مقصورة حديثة — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'سعة الشنطة الخلفية', valueAr: '600 لتر' },
      { labelAr: 'القوة الحصانية', valueAr: '150 حصان' },
    ],
    variants: [
      {
        id: 'octavia-ambition',
        nameAr: 'اتوماتيك / Ambition TSI',
        nameEn: 'Ambition',
        officialPriceEGP: 1590000,
        marketPriceEGP: 1620000,
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '1400 سي سي TSI',
        highlightsAr: ['شاشة 10 بوصة', 'حساسات خلفية', 'مثبت سرعة'],
      },
      {
        id: 'octavia-style',
        nameAr: 'اتوماتيك / Style Plus',
        nameEn: 'Style',
        officialPriceEGP: 1850000,
        marketPriceEGP: 1890000,
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '1400 سي سي TSI',
        highlightsAr: ['عدادات رقمية', 'مصابيح Matrix LED', 'شنطة كهربائية'],
      },
      {
        id: 'octavia-suite',
        nameAr: 'اتوماتيك / Selection Suite جلد فاخر',
        nameEn: 'Selection Suite',
        officialPriceEGP: 1980000,
        marketPriceRangeEGP: [2010000, 2045000],
        transmission: 'أوتوماتيك 8 سرعات',
        engine: '1400 سي سي TSI',
        highlightsAr: ['مقاعد جلد كهربائية بذاكرة', 'كاميرات محيطية', 'جنوط 18 بوصة'],
      },
    ],
  },
  {
    id: 'cupra-leon-2026-new',
    slug: 'cupra-leon-vz-2026-new',
    condition: 'new',
    brand: 'CUPRA',
    brandAr: 'كوبرا',
    model: 'Leon',
    modelAr: 'ليون VZ',
    year: 2026,
    trim: 'VZ Sport',
    priceEGP: 2190000,
    officialPriceRangeEGP: [2190000, 2390000],
    marketPriceRangeEGP: [2235000, 2465000],
    bodyType: 'Hatchback',
    mileageKm: 0,
    engineCapacity: '2000 سي سي تيربو',
    transmission: 'أوتوماتيك 7DSG',
    fuelType: 'بنزين',
    exteriorColor: 'رمادي مغناطيسي',
    exteriorColorHex: '#35383F',
    warranty: '100,000 كم / 5 سنوات',
    conditionSummaryAr: 'زيرو — هاتشباك رياضية',
    availability: 'available',
    featured: false,
    bestSellerDemo: false,
    isRealDealershipShowcase: false,
    showroomOfferNoteAr: 'تقسيط رياضي مرن بمقدم يبدأ من 328,500 ج.م وحتى 84 شهراً',
    dataDisclaimerAr: DEMO_PRICE_DISCLAIMER,
    images: [
      {
        src: '/images/demo/hatchback-sport-new.jpg',
        alt: 'كوبرا ليون 2026 هاتشباك رياضية — صورة توضيحية',
        isDemoAsset: true,
      },
      {
        src: '/images/demo/interior-cockpit-detail.jpg',
        alt: 'مقود رياضي ومقصورة قيادة — صورة توضيحية',
        isDemoAsset: true,
      },
    ],
    specs: [
      { labelAr: 'المقاعد', valueAr: 'مقاعد رياضية حاضنة (Bucket Seats)' },
      { labelAr: 'نظام التعليق', valueAr: 'تحكم ديناميكي متكيف DCC' },
    ],
    variants: [
      {
        id: 'cupra-leon-impulse',
        nameAr: 'اتوماتيك / Impulse 1.4 eTSI',
        nameEn: 'Impulse',
        officialPriceEGP: 2190000,
        marketPriceEGP: 2235000,
        transmission: 'أوتوماتيك 7DSG',
        engine: '1400 سي سي تيربو',
        highlightsAr: ['جنوط نحاسية 18 بوصة', 'سقف بانوراما', 'إضاءة LED محيطية'],
      },
      {
        id: 'cupra-leon-vz',
        nameAr: 'اتوماتيك / VZ Performance 2.0 TSI',
        nameEn: 'VZ Sport',
        officialPriceEGP: 2390000,
        marketPriceRangeEGP: [2425000, 2465000],
        transmission: 'أوتوماتيك 7DSG',
        engine: '2000 سي سي تيربو',
        highlightsAr: ['مقاعد Bucket جلدية', 'تعليق DCC المتكيف', 'نظام صوت Sennheiser'],
      },
    ],
  },
];

export const VEHICLES_CATALOG: VehicleRecord[] = RAW_VEHICLES_CATALOG.map(
  enrichVehicleFinancingData
);
