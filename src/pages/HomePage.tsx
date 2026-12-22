import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarCheck,
  CarFront,
  FileSignature,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/brand/BrandLogo';
import { ShowroomHero3D } from '../components/three/ShowroomHero3D';
import { Button } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';
import { VehicleCard } from '../components/vehicles/VehicleCard';
import { DEALERSHIP_CONFIG } from '../config/dealership';
import {
  fetchDealershipStatsFromApi,
  fetchVehiclesFromApi,
  getAllVehicles,
  type DealershipLiveStats,
} from '../services/vehicleService';
import type { VehicleRecord } from '../types/vehicle';
import { formatPriceEGP } from '../utils/formatters';
import { buildGeneralInquiryMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const WHY_CHOOSE_PILLARS = [
  {
    icon: CarFront,
    title: 'تشكيلة مزدوجة فاخرة',
    description:
      'سيارات جديدة (زيرو) ومستعملة فاخرة (كسر زيرو) مختارة بعناية لتناسب تطلعات الباحثين عن الجودة والحضور.',
  },
  {
    icon: CalendarCheck,
    title: 'معاينة منظمة بموعد',
    description:
      'نرتب لك موعد معاينة خاص داخل المعرض لفحص السيارة ومراجعة تفاصيلها بهدوء تام مع فريقنا.',
  },
  {
    icon: MapPin,
    title: 'فرعان لخدمتك في مصر',
    description:
      'تواجد فعلي في الإسماعيلية ومدينة نصر لتسهيل الزيارة والمعاينة وإتمام إجراءات الشراء.',
  },
  {
    icon: MessageCircle,
    title: 'تواصل مباشر وشفاف',
    description:
      'قنوات اتصال هاتفية وواتساب مباشرة مع مسؤولي المبيعات لتأكيد المواصفات والأسعار دون تعقيد.',
  },
] as const;

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'استكشف السيارة المناسبة',
    description: 'ابحث حسب الماركة أو الميزانية بالجنيه المصري أو نمط الهيكل عبر قوائمنا.',
  },
  {
    step: '02',
    title: 'راجع التفاصيل والمقارنة',
    description: 'اطلع على الصور والمواصفات الكاملة وجدول مقارنة الفئات الرسمية عند توفرها.',
  },
  {
    step: '03',
    title: 'احجز معاينة أو موعد تعاقد',
    description: 'حدد الفرع والتاريخ المناسبين لمعاينة السيارة أو مناقشة إجراءات العقد.',
  },
  {
    step: '04',
    title: 'تأكيد فوري عبر واتساب',
    description: 'تواصل مباشرة برسالة جاهزة تتضمن بيانات السيارة ومرجعها مع فريق المبيعات.',
  },
] as const;

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const [vehicles, setVehicles] = useState<VehicleRecord[]>(() => getAllVehicles());
  const [liveStats, setLiveStats] = useState<DealershipLiveStats | null>(null);

  useEffect(() => {
    let active = true;
    fetchVehiclesFromApi().then((items) => {
      if (active && items.length > 0) setVehicles(items);
    });
    fetchDealershipStatsFromApi().then((stats) => {
      if (active && stats) setLiveStats(stats);
    });
    return () => {
      active = false;
    };
  }, []);

  const newCarsPreview = vehicles.filter((v) => v.condition === 'new').slice(0, 3);
  const usedCarsPreview = vehicles.filter((v) => v.condition === 'used').slice(0, 3);
  const featuredVehicles = vehicles.filter((v) => v.featured).slice(0, 3);
  const bestSellingVehicles = vehicles.filter((v) => v.bestSellerDemo).slice(0, 4);

  const heroSpotlight = featuredVehicles[0];
  const secondarySpotlights = featuredVehicles.slice(1, 3);

  const revealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0.96, y: 10 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.05 },
        transition: { duration: 0.35 },
      };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      {/* 1. PREMIUM MONOCHROME 3D HERO SECTION (JET BLACK) */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#080808] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-md border border-[#C5A059]/45 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                <span>المعرض الرقمي الرسمي — الإسماعيلية | مدينة نصر</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold leading-[1.2] tracking-tight text-white">
                فخامة الاختيار.
                <span className="block text-[#D9B872] mt-1.5">ثقة الاقتناء.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed">
                في <strong className="text-white">Luxury GB Auto</strong> نجمع بين السيارات الجديدة
                والسيارات المستعملة الفاخرة في تجربة عرض رقمية وواقعية تمنحك وضوحاً كاملاً من لحظة
                البحث حتى حجز المعاينة والتعاقد.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button to="/new-cars" size="lg" variant="primary-light">
                  <span>تصفح السيارات الجديدة</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button to="/used-cars" size="lg" variant="secondary-light">
                  <span>السيارات المستعملة</span>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/15 text-xs sm:text-sm">
                <div>
                  <span className="block h-[2px] w-5 bg-[#C5A059] mb-2" aria-hidden="true" />
                  <span className="block text-white font-bold tabular-nums">
                    {liveStats ? `${liveStats.totalVehicles} سيارة متاحة` : 'جديد ومستعمل'}
                  </span>
                  <span className="text-[#A1A1AA] tabular-nums">
                    {liveStats
                      ? `${liveStats.newCount} زيرو • ${liveStats.usedCount} مستعملة`
                      : 'تشكيلة منتقاة'}
                  </span>
                </div>
                <div>
                  <span className="block h-[2px] w-5 bg-[#C5A059] mb-2" aria-hidden="true" />
                  <span className="block text-white font-bold">حجز مباشر</span>
                  <span className="text-[#A1A1AA]">معاينة أو تعاقد</span>
                </div>
                <div>
                  <span className="block h-[2px] w-5 bg-[#C5A059] mb-2" aria-hidden="true" />
                  <span className="block text-white font-bold">فرعان في مصر</span>
                  <span className="text-[#A1A1AA]">الإسماعيلية ومدينة نصر</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ShowroomHero3D
                bodyType="Coupe"
                initialColor="#F0F0EC"
                fallbackImageSrc="/images/dealership/c180-2025-real.jpg"
                fallbackImageAlt="سيارة مرسيدس فاخرة داخل استوديو Luxury GB Auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTRODUCTION TO LUXURY GB AUTO (PURE WHITE) */}
      <motion.section {...revealProps} className="bg-white py-16 sm:py-20 border-b border-[#E4E4E1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-6 sm:p-10">
            <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-xl bg-[#0A0A0A] text-white p-8 text-center border border-black">
              <BrandLogo theme="on-dark" size="lg" showText={false} />
              <p
                className="mt-5 text-lg font-semibold tracking-[0.18em] text-white uppercase"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                LUXURY GB AUTO
              </p>
              <span className="my-2 h-[1px] w-10 bg-[#C5A059]" aria-hidden="true" />
              <p className="text-[11px] text-[#A1A1AA] tracking-wider uppercase">
                {DEALERSHIP_CONFIG.taglineEn}
              </p>
            </div>
            <div className="lg:col-span-8 space-y-5">
              <SectionHeading
                eyebrow="هوية المعرض"
                title="معرض سيارات يضع الثقة وجودة الانتقاء في صدارة التجربة"
                subtitle="يعمل معرض Luxury GB Auto على تقديم سيارات مستعملة مختارة بحالة متميزة إلى جانب تشكيلة من السيارات الجديدة، مع إتاحة المعاينة المباشرة وتواصل سريع عبر الهاتف وواتساب في كل من الإسماعيلية ومدينة نصر."
                tone="light"
              />
              <div className="flex flex-wrap gap-3 pt-2">
                <Button to="/about" variant="primary">
                  <span>تعرف علينا أكثر</span>
                </Button>
                <Button to="/services" variant="secondary">
                  <span>استكشف خدمات المعرض</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 3. NEW CARS PREVIEW (GALLERY ALABASTER) */}
      <motion.section
        {...revealProps}
        className="bg-[#F7F7F5] py-16 sm:py-20 border-b border-[#E4E4E1]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="السيارات الجديدة — زيرو"
            title="أحدث الطرازات الجديدة بمقارنة فئات واضحة"
            subtitle="نماذج عرض توضيحية للسيارات الجديدة مع مقارنة الفئات والأسعار الاسترشادية وخيارات الحجز السريع."
            tone="light"
            action={
              <Button to="/new-cars" variant="primary">
                <span>عرض جميع السيارات الجديدة</span>
                <ArrowLeft className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
              </Button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {newCarsPreview.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        </div>
      </motion.section>

      {/* 4. USED CARS PREVIEW (PURE WHITE) */}
      <motion.section {...revealProps} className="bg-white py-16 sm:py-20 border-b border-[#E4E4E1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="السيارات المستعملة — كسر الزيرو"
            title="سيارات مستعملة منتقاة من صالة عرض Luxury GB Auto"
            subtitle="سيارات مصوّرة داخل استوديو المعرض الفعلي مع توضيح الكيلومترات وحالة الهيكل وتفاصيل الصيانة."
            tone="light"
            action={
              <Button to="/used-cars" variant="secondary">
                <span>عرض جميع السيارات المستعملة</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {usedCarsPreview.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        </div>
      </motion.section>

      {/* 5. FEATURED VEHICLES SPOTLIGHT (JET BLACK INTERLUDE) */}
      {heroSpotlight && (
        <motion.section
          {...revealProps}
          className="bg-[#080808] text-white py-16 sm:py-20 border-b border-white/10"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
            <SectionHeading
              eyebrow="سيارات مميزة"
              title="اختيارات المعرض البارزة"
              subtitle="طرازات مختارة تجمع بين الحضور المتميز والتجهيزات القياسية والفئة السعرية المتوازنة."
              tone="dark"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <article className="lg:col-span-7 relative rounded-xl overflow-hidden border border-white/15 bg-[#111113] min-h-[380px] flex flex-col justify-end group">
                <img
                  src={heroSpotlight.images[0]?.src}
                  alt={heroSpotlight.images[0]?.alt}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/60 to-transparent"
                  aria-hidden="true"
                />
                <div className="relative p-6 sm:p-8 space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1 text-xs font-semibold text-[#0A0A0A]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C5A059]" aria-hidden="true" />
                    <span>
                      {heroSpotlight.isRealDealershipShowcase ? 'موثقة من المعرض' : 'اختيار مميز'}
                    </span>
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white">
                    {heroSpotlight.brand} {heroSpotlight.model} {heroSpotlight.year}
                  </h3>
                  <p className="text-sm text-[#D4D4D8]">
                    {heroSpotlight.trim} • {heroSpotlight.conditionSummaryAr}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="text-xl font-bold text-white tabular-nums">
                      {formatPriceEGP(heroSpotlight.priceEGP)}
                    </span>
                    <Button to={`/vehicles/${heroSpotlight.id}`} variant="primary-light">
                      <span>استعراض السيارة</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </article>

              <div className="lg:col-span-5 grid grid-cols-1 gap-6">
                {secondarySpotlights.map((vehicle) => (
                  <article
                    key={vehicle.id}
                    className="grid grid-cols-1 sm:grid-cols-5 rounded-xl overflow-hidden border border-white/15 bg-[#111113] hover:border-[#C5A059]/60 transition-colors"
                  >
                    <div className="sm:col-span-2 aspect-[16/10] sm:aspect-auto bg-black">
                      <img
                        src={vehicle.images[0]?.src}
                        alt={vehicle.images[0]?.alt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-3 p-5 flex flex-col justify-between gap-3">
                      <div>
                        <span className="text-xs font-semibold text-[#C5A059] tabular-nums">
                          {vehicle.condition === 'new' ? 'زيرو' : 'مستعملة'} • {vehicle.year}
                        </span>
                        <h3 className="mt-1 text-lg font-bold text-white">
                          {vehicle.brand} {vehicle.model}
                        </h3>
                        <p className="text-xs text-[#A1A1AA] mt-1">{vehicle.trim}</p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                        <span className="text-sm font-bold text-white tabular-nums">
                          {formatPriceEGP(vehicle.priceEGP)}
                        </span>
                        <Link
                          to={`/vehicles/${vehicle.id}`}
                          className="text-xs font-semibold text-white hover:text-[#C5A059] inline-flex items-center gap-1"
                        >
                          <span>التفاصيل</span>
                          <ArrowLeft className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* 6. BEST-SELLING VEHICLES (GALLERY ALABASTER) */}
      <motion.section
        {...revealProps}
        className="bg-[#F7F7F5] py-16 sm:py-20 border-b border-[#E4E4E1]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="نماذج عرض مختارة"
            title="السيارات الأكثر طلباً"
            subtitle="تشكيلة توضيحية هادئة لأبرز الطرازات التي تشهد اهتماماً متكرراً من زوار المعرض."
            tone="light"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bestSellingVehicles.map((vehicle, index) => (
              <Link
                key={vehicle.id}
                to={`/vehicles/${vehicle.id}`}
                className="group rounded-xl border border-[#E4E4E1] bg-white p-4 hover:border-[#0A0A0A]/45 hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-sm font-semibold text-[#C5A059] tabular-nums"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      0{index + 1}
                    </span>
                    <span className="text-[11px] text-[#52525B] rounded-md border border-[#E4E4E1] bg-[#F7F7F5] px-2.5 py-0.5">
                      {vehicle.condition === 'new' ? 'جديدة' : 'مستعملة'}
                    </span>
                  </div>
                  <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#111113]">
                    <img
                      src={vehicle.images[0]?.src}
                      alt={vehicle.images[0]?.alt}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#0A0A0A] group-hover:text-[#9A7835] transition-colors">
                      {vehicle.brand} {vehicle.model}
                    </h3>
                    <p className="text-xs text-[#71717A] mt-0.5 tabular-nums">موديل {vehicle.year}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#EFEFED] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0A0A0A] tabular-nums">
                    {formatPriceEGP(vehicle.priceEGP)}
                  </span>
                  <span className="text-[#0A0A0A] font-semibold">عرض</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 7. WHY CHOOSE LUXURY GB AUTO (PURE WHITE) */}
      <motion.section {...revealProps} className="bg-white py-16 sm:py-20 border-b border-[#E4E4E1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            eyebrow="لماذا Luxury GB Auto؟"
            title="تجربة اقتناء مبنية على الوضوح والاحترافية"
            align="center"
            tone="light"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-6 space-y-4 hover:border-[#0A0A0A]/40 transition-colors"
                >
                  <div className="h-12 w-12 rounded-lg bg-[#0A0A0A] border border-[#C5A059]/35 flex items-center justify-center text-[#C5A059]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0A0A0A]">{item.title}</h3>
                  <p className="text-sm text-[#52525B] leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 8. VEHICLE INSPECTION / PURCHASE JOURNEY (GALLERY ALABASTER) */}
      <motion.section
        {...revealProps}
        className="bg-[#F7F7F5] py-16 sm:py-20 border-b border-[#E4E4E1]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            eyebrow="رحلتك معنا"
            title="من الاكتشاف الرقمي إلى المعاينة والتعاقد"
            subtitle="خطوات عملية مصممة لتوفير وقتك وتجهيز كل تفاصيل السيارة قبل زيارتك للمعرض."
            tone="light"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {JOURNEY_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-3 shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
              >
                <span
                  className="text-3xl font-bold text-[#C5A059] block tabular-nums"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-[#0A0A0A]">{item.title}</h3>
                <p className="text-sm text-[#52525B] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button to="/booking/inspection" variant="primary">
              <ShieldCheck className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
              <span>احجز معاينة سيارة</span>
            </Button>
            <Button to="/booking/contract" variant="secondary">
              <FileSignature className="h-4 w-4" aria-hidden="true" />
              <span>احجز موعد للعقد</span>
            </Button>
          </div>
        </div>
      </motion.section>

      {/* 9. SHOWROOM EXPERIENCE (PURE WHITE) */}
      <motion.section {...revealProps} className="bg-white py-16 sm:py-20 border-b border-[#E4E4E1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="تجربة المعرض"
            title="صالة عرض Luxury GB Auto على أرض الواقع"
            subtitle="استوديو إضاءة مخصص لإبراز أدق تفاصيل السيارات قبل معاينتها فعلياً في فروعنا."
            tone="light"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-4 rounded-xl overflow-hidden border border-[#E4E4E1] bg-[#0A0A0A]">
              <img
                src="/images/dealership/showroom-exterior-real.jpg"
                alt="الواجهة الخارجية لمعرض Luxury GB Auto مع شعار GB المضاء"
                loading="lazy"
                className="h-72 lg:h-full w-full object-cover"
              />
            </div>
            <div className="lg:col-span-4 rounded-xl overflow-hidden border border-[#E4E4E1] bg-[#0A0A0A]">
              <img
                src="/images/dealership/showroom-bay-real.jpg"
                alt="صالة العرض الداخلية لمعرض Luxury GB Auto بإضاءة الحلقات الدائرية"
                loading="lazy"
                className="h-72 lg:h-full w-full object-cover"
              />
            </div>
            <div className="lg:col-span-4 rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-[#0A0A0A]">فروعنا الرسمية</h3>
                {DEALERSHIP_CONFIG.branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="rounded-lg border border-[#E4E4E1] bg-white p-4 space-y-1"
                  >
                    <p className="font-semibold text-[#0A0A0A] flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#C5A059] shrink-0" aria-hidden="true" />
                      <span>{branch.nameAr}</span>
                    </p>
                    <p className="text-xs text-[#52525B]">{branch.addressNoteAr}</p>
                  </div>
                ))}
              </div>
              <Button
                href={DEALERSHIP_CONFIG.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                className="w-full"
              >
                <span>فتح الموقع على خرائط جوجل</span>
              </Button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 10. CONTACT / WHATSAPP CTA (JET BLACK BAND) */}
      <section className="bg-[#080808] text-white py-16 sm:py-20 border-t border-[#C5A059]/30">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-white/15 bg-[#101012] p-8 sm:p-12 text-center space-y-6 shadow-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
              خدمة العملاء المباشرة
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-white">
              هل لديك سيارة محددة في ذهنك؟ تواصل معنا مباشرة
            </h2>
            <p className="text-sm sm:text-base text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed">
              فريق المبيعات جاهز للرد على استفساراتك حول التوافر والأسعار اليومية أو ترتيب موعد
              معاينة في فرع الإسماعيلية أو مدينة نصر.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button
                href={buildWhatsAppUrl(buildGeneralInquiryMessage())}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
                size="lg"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>تواصل عبر واتساب</span>
              </Button>
              <Button
                href={`tel:${DEALERSHIP_CONFIG.phones[0]}`}
                variant="primary-light"
                size="lg"
              >
                <Phone className="h-5 w-5 text-[#0A0A0A]" aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {DEALERSHIP_CONFIG.phones[0]}
                </span>
              </Button>
              <Button to="/contact" variant="secondary-light" size="lg">
                <span>جميع أرقام التواصل والفروع</span>
              </Button>
            </div>
            <p className="text-[11px] text-[#A1A1AA]/75">{DEALERSHIP_CONFIG.whatsapp.noteAr}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
