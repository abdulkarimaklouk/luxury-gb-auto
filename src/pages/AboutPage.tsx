import { CheckCircle2, ExternalLink, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/brand/BrandLogo';
import { Button } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';
import { DEALERSHIP_CONFIG } from '../config/dealership';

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
  return (
    <div className="bg-[#0E0E10] text-[#F4F3EF]">
      {/* Hero Intro */}
      <section className="border-b border-[#D4BD82]/15 bg-[radial-gradient(circle_at_top_right,rgba(212,189,130,0.12),transparent_50%),linear-gradient(180deg,#0E0E10_0%,#141418_100%)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D4BD82] uppercase">
                <span className="h-[1px] w-7 bg-[#D4BD82]" aria-hidden="true" />
                <span>من نحن — Luxury GB Auto</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold leading-tight text-[#F4F3EF]">
                معرض سيارات حديث يجمع بين الفخامة والشفافية
              </h1>
              <p className="text-base sm:text-lg text-[#B8B4AA] leading-relaxed">
                <strong className="text-[#F4F3EF]">Luxury GB Auto</strong> هو معرض سيارات مصري
                متخصص في عرض وبيع السيارات الجديدة (الزيرو) والسيارات المستعملة الفاخرة، من خلال
                تواجد فعلي في <strong className="text-[#D4BD82]">الإسماعيلية ومدينة نصر</strong>.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button to="/new-cars" variant="primary">
                  <span>استكشف السيارات الجديدة</span>
                </Button>
                <Button to="/used-cars" variant="secondary">
                  <span>استكشف السيارات المستعملة</span>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl border border-[#D4BD82]/25 bg-[#141418] p-8 flex flex-col items-center text-center gap-4">
              <BrandLogo variant="gold" size="lg" showText={false} />
              <p
                className="text-xl font-semibold tracking-[0.2em] text-[#F4F3EF]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                LUXURY GB AUTO
              </p>
              <p className="text-xs tracking-wider text-[#D4BD82] uppercase">
                {DEALERSHIP_CONFIG.taglineEn}
              </p>
              <p className="text-xs text-[#B8B4AA] leading-relaxed max-w-xs">
                شعار GB الأصلي يعبر عن هويتنا البصرية الموحدة في صالات العرض والمنصة الرقمية.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy & Quality Commitment */}
      <section className="py-16 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="فلسفة العلامة"
            title="التزامنا بالجودة وتجربة العميل"
            subtitle="نعمل على تسهيل رحلة العميل من البحث الرقمي إلى المعاينة الفعلية داخل المعرض."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PHILOSOPHY_POINTS.map((point) => (
              <div
                key={point.title}
                className="rounded-2xl border border-white/10 bg-[#15151A] p-6 space-y-3"
              >
                <CheckCircle2 className="h-6 w-6 text-[#D4BD82]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#F4F3EF]">{point.title}</h2>
                <p className="text-sm text-[#B8B4AA] leading-relaxed">{point.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real Showroom Gallery */}
      <section className="py-16 border-b border-white/10 bg-[#121216]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="صالة العرض الواقعية"
            title="من استوديو Luxury GB Auto الرسمي"
            subtitle="صور حقيقية لواجهة المعرض وصالة التصوير والمعاينة الداخلية."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <figure className="rounded-2xl overflow-hidden border border-white/10 bg-[#15151A]">
              <img
                src="/images/dealership/showroom-exterior-real.jpg"
                alt="الواجهة الخارجية لمعرض Luxury GB Auto مع شعار GB المضاء"
                loading="lazy"
                className="h-80 w-full object-cover"
              />
              <figcaption className="p-4 text-xs sm:text-sm text-[#B8B4AA]">
                الواجهة الرسمية لمعرض Luxury GB Auto ولافتة الشعار المضاءة.
              </figcaption>
            </figure>

            <figure className="rounded-2xl overflow-hidden border border-white/10 bg-[#15151A]">
              <img
                src="/images/dealership/showroom-bay-real.jpg"
                alt="صالة العرض الداخلية لمعرض Luxury GB Auto"
                loading="lazy"
                className="h-80 w-full object-cover"
              />
              <figcaption className="p-4 text-xs sm:text-sm text-[#B8B4AA]">
                منطقة العرض والتصوير الداخلية بإضاءة الحلقات الدائرية المميزة.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Locations & Contact */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="الفروع والتواصل"
            title="أماكن التواجد وأرقام التواصل"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEALERSHIP_CONFIG.branches.map((branch) => (
              <div
                key={branch.id}
                className="rounded-2xl border border-white/10 bg-[#15151A] p-6 space-y-3"
              >
                <MapPin className="h-6 w-6 text-[#D4BD82]" aria-hidden="true" />
                <h3 className="text-lg font-bold text-[#F4F3EF]">{branch.nameAr}</h3>
                <p className="text-sm text-[#B8B4AA]">{branch.regionAr}</p>
                <p className="text-xs text-[#B8B4AA]/85 leading-relaxed">
                  {branch.addressNoteAr}
                </p>
                <a
                  href={branch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4BD82] hover:underline pt-1"
                >
                  <span>فتح الموقع على الخريطة</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ))}

            <div className="rounded-2xl border border-[#D4BD82]/30 bg-[#15151A] p-6 space-y-4">
              <ShieldCheck className="h-6 w-6 text-[#D4BD82]" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#F4F3EF]">أرقام الاتصال المباشر</h3>
              <ul className="space-y-2 text-sm list-none m-0 p-0">
                {DEALERSHIP_CONFIG.phones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={`tel:${phone}`}
                      className="inline-flex items-center gap-2 text-[#F4F3EF] hover:text-[#D4BD82]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#D4BD82]" aria-hidden="true" />
                      <span dir="ltr">{phone}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <Button to="/contact" variant="primary" className="w-full">
                <span>صفحة التواصل الكاملة</span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
