import { ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import { VehicleCatalogView } from '../components/vehicles/VehicleCatalogView';
import {
  getBestSellingVehicles,
  getFeaturedVehicles,
  getVehiclesByCondition,
} from '../services/vehicleService';

export function UsedCarsPage() {
  const usedVehicles = getVehiclesByCondition('used');
  const featured = getFeaturedVehicles('used');
  const bestSelling = getBestSellingVehicles('used');

  return (
    <div>
      <VehicleCatalogView
        mode="used"
        vehicles={usedVehicles}
        featuredVehicles={featured}
        bestSellingVehicles={bestSelling}
        eyebrow="كسر الزيرو والمستعمل الفاخر — @luxurygb1"
        title="السيارات المستعملة"
        subtitle="سيارات مستعملة منتقاة ومصوّرة داخل صالة عرض Luxury GB Auto مع توضيح الكيلومترات وحالة الفابريكا وسجل الصيانة وإمكانية المعاينة المسبقة."
        disclaimerText="تتضمن هذه القائمة سيارات حقيقية منشورة على حساب المعرض الرسمي (@luxurygb1) مع أسعار تقديرية توضيحية، إلى جانب نماذج عرض إضافية لتغطية كافة أنماط الهيكل — يُرجى تأكيد التوافر والسعر النهائي عبر الهاتف أو واتساب."
      />

      {/* Used-Specific Quality Assurance Strip */}
      <section className="border-t border-white/10 bg-[#121216] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-white/10 bg-[#16161B] p-6 space-y-2.5">
              <ShieldCheck className="h-6 w-6 text-[#D4BD82]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#F4F3EF]">وضوح حالة الهيكل والفابريكا</h2>
              <p className="text-sm text-[#B8B4AA] leading-relaxed">
                نوضح في بطاقة وتفاصيل كل سيارة مستعملة حالة الطلاء والفابريكا وتفاصيل العداد المتاحة.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#16161B] p-6 space-y-2.5">
              <Wrench className="h-6 w-6 text-[#D4BD82]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#F4F3EF]">توثيق الصيانات والضمان</h2>
              <p className="text-sm text-[#B8B4AA] leading-relaxed">
                عند توفر سجل صيانة بالتوكيل أو باقي ضمان، يتم عرضه بشفافية كاملة ضمن مواصفات السيارة.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#16161B] p-6 space-y-2.5">
              <Sparkles className="h-6 w-6 text-[#D4BD82]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#F4F3EF]">معاينة فعلية قبل الشراء</h2>
              <p className="text-sm text-[#B8B4AA] leading-relaxed">
                احجز موعد معاينة من صفحة أي سيارة لفحصها ميدانياً في فرع الإسماعيلية أو مدينة نصر.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
