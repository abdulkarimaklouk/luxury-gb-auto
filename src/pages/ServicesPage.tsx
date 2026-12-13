import {
  ArrowLeft,
  CalendarCheck,
  CarFront,
  Compass,
  FileSignature,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';
import { buildGeneralInquiryMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const OFFERINGS = [
  {
    icon: Sparkles,
    title: 'بيع السيارات الجديدة (الزيرو)',
    description:
      'نوفر لعملائنا إمكانية استعراض أحدث طرازات السيارات الجديدة ومقارنة فئاتها المتعددة وترتيب إجراءات الحجز والتعاقد عبر المعرض.',
    ctaLabel: 'تصفح السيارات الجديدة',
    ctaTo: '/new-cars',
  },
  {
    icon: CarFront,
    title: 'بيع السيارات المستعملة الفاخرة',
    description:
      'تشكيلة منتقاة من السيارات المستعملة وكسر الزيرو مع توضيح حالة الفابريكا والكيلومترات وتفاصيل الصيانة المتاحة بكل شفافية.',
    ctaLabel: 'تصفح السيارات المستعملة',
    ctaTo: '/used-cars',
  },
  {
    icon: CalendarCheck,
    title: 'تنظيم مواعيد المعاينة',
    description:
      'نرتب لك موعد معاينة مخصصاً داخل المعرض لتفقد السيارة على أرض الواقع والتحقق من حالتها قبل اتخاذ قرار الشراء.',
    ctaLabel: 'حجز معاينة',
    ctaTo: '/booking/inspection',
  },
  {
    icon: Compass,
    title: 'استشارات اختيار السيارة المناسبة',
    description:
      'يساعدك فريق المبيعات في ترشيح السيارة الأنسب لاحتياجاتك اليومية وميزانيتك بالجنيه المصري ونمط الهيكل المفضل لديك.',
    ctaLabel: 'تواصل معنا للاستشارة',
    ctaTo: '/contact',
  },
  {
    icon: FileSignature,
    title: 'مواعيد التعاقد ومناقشة الشراء',
    description:
      'مسار مخصص لحجز موعد مناقشة التعاقد وإتمام خطوات الشراء بوضوح وتنظيم في فرع الإسماعيلية أو مدينة نصر.',
    ctaLabel: 'حجز موعد للعقد',
    ctaTo: '/booking/contract',
  },
  {
    icon: MessageCircle,
    title: 'الاستفسار الفوري عن السيارات',
    description:
      'تواصل مباشرة عبر واتساب أو الهاتف مع إرسال مرجع السيارة المختارة للحصول على أحدث المعلومات حول التوافر والسعر.',
    ctaLabel: 'تواصل عبر واتساب',
    ctaHref: buildWhatsAppUrl(buildGeneralInquiryMessage('الاستفسار عن خدمات ومنتجات المعرض')),
  },
] as const;

export function ServicesPage() {
  return (
    <div className="bg-[#0E0E10] text-[#F4F3EF]">
      <section className="border-b border-[#D4BD82]/15 bg-[radial-gradient(circle_at_top_left,rgba(212,189,130,0.12),transparent_50%),linear-gradient(180deg,#0E0E10_0%,#141418_100%)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D4BD82] uppercase">
            <span className="h-[1px] w-7 bg-[#D4BD82]" aria-hidden="true" />
            <span>ماذا نقدم — Luxury GB Auto</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#F4F3EF] max-w-3xl leading-tight">
            خدمات متكاملة لاقتناء سيارتك بثقة ووضوح
          </h1>
          <p className="text-base sm:text-lg text-[#B8B4AA] max-w-2xl leading-relaxed">
            نركز في Luxury GB Auto على تقديم تجربة شراء منظمة تشمل السيارات الجديدة والمستعملة،
            والمعاينة المسبقة، ومواعيد التعاقد، والاستشارة المباشرة.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            eyebrow="مجالات عمل المعرض"
            title="كيف نساعدك في كل مرحلة"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {OFFERINGS.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.title}
                  className="rounded-3xl border border-white/10 bg-[#15151A] p-7 flex flex-col justify-between gap-6 hover:border-[#D4BD82]/40 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="h-12 w-12 rounded-2xl bg-[#D4BD82]/12 border border-[#D4BD82]/30 flex items-center justify-center text-[#D4BD82]">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h2 className="text-xl font-bold text-[#F4F3EF]">{service.title}</h2>
                    <p className="text-sm text-[#B8B4AA] leading-relaxed">{service.description}</p>
                  </div>

                  {'ctaHref' in service ? (
                    <Button
                      href={service.ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="whatsapp"
                      className="w-full"
                    >
                      <span>{service.ctaLabel}</span>
                    </Button>
                  ) : (
                    <Button to={service.ctaTo} variant="secondary" className="w-full">
                      <span>{service.ctaLabel}</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
