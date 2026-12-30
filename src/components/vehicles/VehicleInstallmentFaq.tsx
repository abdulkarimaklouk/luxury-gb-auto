import { useEffect, useId, useMemo, useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { fetchVehicleFaqsFromApi } from '../../services/vehicleService';
import type { VehicleRecord, VehicleVariant } from '../../types/vehicle';
import {
  buildVehicleInstallmentFaqs,
  type InstallmentFaqItem,
} from '../../utils/installmentCalculator';
import { buildGeneralInquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { WhatsAppButton } from '../ui/WhatsAppButton';

interface VehicleInstallmentFaqProps {
  vehicle: VehicleRecord;
  selectedVariant?: VehicleVariant | null;
}

export function VehicleInstallmentFaq({
  vehicle,
  selectedVariant,
}: VehicleInstallmentFaqProps) {
  const faqHeadingId = useId();
  const fallbackFaqItems = useMemo(
    () => buildVehicleInstallmentFaqs(vehicle, selectedVariant),
    [vehicle, selectedVariant]
  );
  const [liveFaqItems, setLiveFaqItems] = useState<InstallmentFaqItem[] | null>(null);

  useEffect(() => {
    let active = true;
    setLiveFaqItems(null);
    fetchVehicleFaqsFromApi(vehicle.id, selectedVariant?.id).then((items) => {
      if (active && items && items.length > 0) {
        setLiveFaqItems(items);
      }
    });
    return () => {
      active = false;
    };
  }, [vehicle.id, selectedVariant?.id]);

  const faqItems = liveFaqItems ?? fallbackFaqItems;
  const customQuestionUrl = buildWhatsAppUrl(
    buildGeneralInquiryMessage(
      `استفسار عن شروط التقسيط والمقدم لسيارة ${vehicle.brand} ${vehicle.model} ${vehicle.year} (مرجع: ${vehicle.id})`
    )
  );

  return (
    <section className="installment-faq space-y-5" aria-labelledby={faqHeadingId}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
            <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
            <span>دليل التقسيط والتمويل</span>
          </span>
          <h2 id={faqHeadingId} className="text-2xl font-bold text-[#0A0A0A] mt-1">
            أسئلة شائعة حول تقسيط {vehicle.brandAr} {vehicle.modelAr}
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] mt-1">
            إجابات واضحة على أبرز استفسارات العملاء حول المقدم، الأوراق المطلوبة، وفترة الموافقة.
          </p>
        </div>
      </div>

      {/* Native <details> Accordion — non-exclusive so buyers can compare answers side-by-side */}
      <div className="space-y-3">
        {faqItems.map((item, idx) => (
          <details
            key={item.id}
            open={idx === 0}
            className="rounded-xl border border-[#E4E4E1] bg-white overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.02)] open:border-[#0A0A0A]/40"
          >
            <summary className="flex items-center gap-3 px-5 py-4 text-sm sm:text-base font-bold text-[#0A0A0A] cursor-pointer hover:bg-[#FAF9F6] select-none">
              <ChevronDown
                className="faq-chevron h-4 w-4 text-[#C5A059] shrink-0"
                aria-hidden="true"
              />
              <span>{item.questionAr}</span>
            </summary>
            <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#52525B] leading-relaxed border-t border-[#F2F2F0]">
              {item.answerAr}
            </div>
          </details>
        ))}
      </div>

      {/* Direct Advisor Prompt */}
      <div className="rounded-xl border border-[#E4E4E1] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#FAF6EC] border border-[#C5A059]/45 flex items-center justify-center text-[#9A7835] shrink-0">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0A0A0A]">
              لديك سؤال خاص عن مقدم مختلف أو استبدال سيارتك الحالية كمقدم؟
            </p>
            <p className="text-xs text-[#52525B] mt-0.5">
              فريق المبيعات والتمويل في Luxury GB Auto جاهز لحساب عرض مخصص لحالتك فوراً.
            </p>
          </div>
        </div>
        <WhatsAppButton
          href={customQuestionUrl}
          label="اسأل مستشار التقسيط"
          size="md"
          className="shrink-0"
        />
      </div>
    </section>
  );
}
