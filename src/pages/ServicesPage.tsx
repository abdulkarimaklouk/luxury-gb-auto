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
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      <section className="border-b border-white/10 bg-[#080808] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-5">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
            <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
            <span>ماذا نقدم — Luxury GB Auto</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-white max-w-3xl leading-tight">
            خدمات متكاملة لاقتناء سيارتك بثقة ووضوح
          </h1>
          <p className="text-base sm:text-lg text-[#A1A1AA] max-w-2xl leading-relaxed">
            نركز في Luxury GB Auto على تقديم تجربة شراء منظمة تشمل السيارات الجديدة والمستعملة،
            والمعاينة المسبقة، ومواعيد التعاقد، والاستشارة المباشرة.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading eyebrow="مجالات عمل المعرض" title="كيف نساعدك في كل مرحلة" tone="light" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {OFFERINGS.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.title}
                  className="rounded-xl border border-[#E4E4E1] bg-white p-7 flex flex-col justify-between gap-6 hover:border-[#0A0A0A]/45 hover:shadow-md transition-all"
                >
                  <div className="space-y-4">
                    <div className="h-12 w-12 rounded-lg bg-[#0A0A0A] border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h2 className="text-xl font-bold text-[#0A0A0A]">{service.title}</h2>
                    <p className="text-sm text-[#52525B] leading-relaxed">{service.description}</p>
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
                    <Button to={service.ctaTo} variant="primary" className="w-full">
                      <span>{service.ctaLabel}</span>
                      <ArrowLeft className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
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
