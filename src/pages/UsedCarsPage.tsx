import { useEffect, useState } from 'react';
import { ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import { VehicleCatalogView } from '../components/vehicles/VehicleCatalogView';
import { fetchVehiclesFromApi, getVehiclesByCondition } from '../services/vehicleService';
import type { VehicleRecord } from '../types/vehicle';

export function UsedCarsPage() {
  const [usedVehicles, setUsedVehicles] = useState<VehicleRecord[]>(() =>
    getVehiclesByCondition('used')
  );

  useEffect(() => {
    let active = true;
    fetchVehiclesFromApi('used').then((items) => {
      if (active && items.length > 0) setUsedVehicles(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const featured = usedVehicles.filter((v) => v.featured);
  const bestSelling = usedVehicles.filter((v) => v.bestSellerDemo);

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
      <section className="border-t border-[#E4E4E1] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-6 space-y-2.5">
              <div className="h-10 w-10 rounded-lg bg-[#0A0A0A] text-[#C5A059] flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-[#0A0A0A]">وضوح حالة الهيكل والفابريكا</h2>
              <p className="text-sm text-[#52525B] leading-relaxed">
                نوضح في بطاقة وتفاصيل كل سيارة مستعملة حالة الطلاء والفابريكا وتفاصيل العداد المتاحة.
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-6 space-y-2.5">
              <div className="h-10 w-10 rounded-lg bg-[#0A0A0A] text-[#C5A059] flex items-center justify-center">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-[#0A0A0A]">توثيق الصيانات والضمان</h2>
              <p className="text-sm text-[#52525B] leading-relaxed">
                عند توفر سجل صيانة بالتوكيل أو باقي ضمان، يتم عرضه بشفافية كاملة ضمن مواصفات السيارة.
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-6 space-y-2.5">
              <div className="h-10 w-10 rounded-lg bg-[#0A0A0A] text-[#C5A059] flex items-center justify-center">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-[#0A0A0A]">معاينة فعلية قبل الشراء</h2>
              <p className="text-sm text-[#52525B] leading-relaxed">
                احجز موعد معاينة من صفحة أي سيارة لفحصها ميدانياً في فرع الإسماعيلية أو مدينة نصر.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
