import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/brand/BrandLogo';
import { Button } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';
import { DEALERSHIP_CONFIG } from '../config/dealership';
import {
  fetchDealershipInfoFromApi,
  type DealershipInfoWithStats,
} from '../services/vehicleService';

const PHILOSOPHY_POINTS = [
  {
    title: 'انتقاء دقيق للسيارات',
    description:
      'نركز على تقديم سيارات جديدة وسيارات مستعملة منتقاة بحالة واضحة وموثقة بالصور والتفاصيل الأساسية.',
  },
  {
    title: 'وضوح التجربة والبيانات',
    description:
      'نؤمن بأن ثقة العميل تبدأ من عرض المواصفات الحقيقية المتوفرة وعدم المبالغة أو إخفاء التفاصيل.',
  },
  {
    title: 'معاينة وتعاقد منظم',
    description:
      'نوفر مساراً واضحاً لحجز مواعيد المعاينة أو مناقشة التعاقد بما يحترم وقت العميل في فروعنا.',
  },
] as const;

export function AboutPage() {
  const [dealershipInfo, setDealershipInfo] = useState<DealershipInfoWithStats | null>(null);

  useEffect(() => {
    let active = true;
    fetchDealershipInfoFromApi().then((info) => {
      if (active && info) setDealershipInfo(info);
    });
    return () => {
      active = false;
    };
  }, []);

  const dealership = dealershipInfo ?? DEALERSHIP_CONFIG;
  const liveStats = dealershipInfo?.stats ?? null;

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      {/* Jet-Black Intro Banner */}
      <section className="border-b border-white/10 bg-[#080808] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
                <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
                <span>من نحن — Luxury GB Auto</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold leading-tight text-white">
                معرض سيارات حديث يجمع بين الفخامة والشفافية
              </h1>
              <p className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed">
                <strong className="text-white">Luxury GB Auto</strong> هو معرض سيارات مصري متخصص في
                عرض وبيع السيارات الجديدة (الزيرو) والسيارات المستعملة الفاخرة، من خلال تواجد فعلي
                في <strong className="text-[#D9B872]">الإسماعيلية ومدينة نصر</strong>.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button to="/new-cars" variant="primary-light">
                  <span>استكشف السيارات الجديدة</span>
                </Button>
                <Button to="/used-cars" variant="secondary-light">
                  <span>استكشف السيارات المستعملة</span>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-white/15 bg-[#101012] p-8 flex flex-col items-center text-center gap-4">
              <BrandLogo theme="on-dark" size="lg" showText={false} />
              <p
                className="text-xl font-semibold tracking-[0.2em] text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                LUXURY GB AUTO
              </p>
              <span className="h-[1px] w-10 bg-[#C5A059]" aria-hidden="true" />
              <p className="text-xs tracking-wider text-[#A1A1AA] uppercase">
                {dealership.taglineEn}
              </p>
              <p className="text-xs text-[#A1A1AA] leading-relaxed max-w-xs">
                شعار GB الأصلي يعبر عن هويتنا البصرية الموحدة بالأبيض والأسود في صالات العرض والمنصة
                الرقمية.
              </p>
              {liveStats && (
                <dl className="w-full grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
                  <div>
                    <dt className="text-[10px] text-[#A1A1AA]">إجمالي المعرض</dt>
                    <dd className="text-base font-bold text-white tabular-nums mt-0.5">
                      {liveStats.totalVehicles}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#A1A1AA]">علامات تجارية</dt>
                    <dd className="text-base font-bold text-[#C5A059] tabular-nums mt-0.5">
                      {liveStats.brandsCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#A1A1AA]">متاح الآن</dt>
                    <dd className="text-base font-bold text-white tabular-nums mt-0.5">
                      {liveStats.availableCount}
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy & Quality Commitment (White) */}
      <section className="bg-white py-16 border-b border-[#E4E4E1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="فلسفة العلامة"
            title="التزامنا بالجودة وتجربة العميل"
            subtitle="نعمل على تسهيل رحلة العميل من البحث الرقمي إلى المعاينة الفعلية داخل المعرض."
            tone="light"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PHILOSOPHY_POINTS.map((point) => (
              <div
                key={point.title}
                className="rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-6 space-y-3"
              >
                <div className="h-10 w-10 rounded-lg bg-[#0A0A0A] text-[#C5A059] flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-bold text-[#0A0A0A]">{point.title}</h2>
                <p className="text-sm text-[#52525B] leading-relaxed">{point.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real Showroom Gallery (Alabaster) */}
      <section className="bg-[#F7F7F5] py-16 border-b border-[#E4E4E1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="صالة العرض الواقعية"
            title="من استوديو Luxury GB Auto الرسمي"
            subtitle="صور حقيقية لواجهة المعرض وصالة التصوير والمعاينة الداخلية."
            tone="light"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <figure className="rounded-xl overflow-hidden border border-[#E4E4E1] bg-white shadow-xs">
              <img
                src="/images/dealership/showroom-exterior-real.jpg"
                alt="الواجهة الخارجية لمعرض Luxury GB Auto مع شعار GB المضاء"
                loading="lazy"
                className="h-80 w-full object-cover"
              />
              <figcaption className="p-4 text-xs sm:text-sm text-[#52525B]">
                الواجهة الرسمية لمعرض Luxury GB Auto ولافتة الشعار المضاءة.
              </figcaption>
            </figure>

            <figure className="rounded-xl overflow-hidden border border-[#E4E4E1] bg-white shadow-xs">
              <img
                src="/images/dealership/showroom-bay-real.jpg"
                alt="صالة العرض الداخلية لمعرض Luxury GB Auto"
                loading="lazy"
                className="h-80 w-full object-cover"
              />
              <figcaption className="p-4 text-xs sm:text-sm text-[#52525B]">
                منطقة العرض والتصوير الداخلية بإضاءة الحلقات الدائرية المميزة.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Locations & Contact (White) */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading eyebrow="الفروع والتواصل" title="أماكن التواجد وأرقام التواصل" tone="light" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dealership.branches.map((branch) => (
              <div
                key={branch.id}
                className="rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-6 space-y-3"
              >
                <MapPin className="h-6 w-6 text-[#C5A059]" aria-hidden="true" />
                <h3 className="text-lg font-bold text-[#0A0A0A]">{branch.nameAr}</h3>
                <p className="text-sm text-[#52525B]">{branch.regionAr}</p>
                <p className="text-xs text-[#71717A] leading-relaxed">{branch.addressNoteAr}</p>
                <a
                  href={branch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A0A0A] hover:text-[#9A7835] hover:underline pt-1"
                >
                  <span>فتح الموقع على الخريطة</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                </a>
              </div>
            ))}

            <div className="rounded-xl border border-[#0A0A0A] bg-[#0A0A0A] text-white p-6 space-y-4">
              <ShieldCheck className="h-6 w-6 text-[#C5A059]" aria-hidden="true" />
              <h3 className="text-lg font-bold text-white">أرقام الاتصال المباشر</h3>
              <ul className="space-y-2 text-sm list-none m-0 p-0">
                {dealership.phones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={`tel:${phone}`}
                      className="inline-flex items-center gap-2 text-white/90 hover:text-[#C5A059]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                      <span dir="ltr" className="tabular-nums">
                        {phone}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <Button to="/contact" variant="primary-light" className="w-full">
                <span>صفحة التواصل الكاملة</span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
