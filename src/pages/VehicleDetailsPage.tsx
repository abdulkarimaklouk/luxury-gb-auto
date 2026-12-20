import { useEffect, useRef, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/ui/StateViews';
import { VariantComparisonTable } from '../components/vehicles/VariantComparisonTable';
import { VehicleCard } from '../components/vehicles/VehicleCard';
import { VehicleConversionPanel } from '../components/vehicles/VehicleConversionPanel';
import { VehicleGallery } from '../components/vehicles/VehicleGallery';
import { VehicleInstallmentCalculator } from '../components/vehicles/VehicleInstallmentCalculator';
import { VehicleInstallmentFaq } from '../components/vehicles/VehicleInstallmentFaq';
import { VehiclePriceHistoryTable } from '../components/vehicles/VehiclePriceHistoryTable';
import { VehiclePricingOverviewCard } from '../components/vehicles/VehiclePricingOverviewCard';
import {
  fetchSimilarVehiclesFromApi,
  fetchVehicleByIdFromApi,
  getAllVehicles,
  getVehicleById,
} from '../services/vehicleService';
import type { VehicleRecord } from '../types/vehicle';
import { BODY_TYPE_LABELS_AR, formatMileage } from '../utils/formatters';

export function VehicleDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const [vehicle, setVehicle] = useState<VehicleRecord | undefined>(() => getVehicleById(id));
  const calculatorSectionRef = useRef<HTMLDivElement>(null);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    vehicle?.variants?.[0]?.id ?? null
  );
  const [similarVehicles, setSimilarVehicles] = useState<VehicleRecord[]>([]);

  useEffect(() => {
    let active = true;
    const initial = getVehicleById(id);
    setVehicle(initial);
    setSelectedVariantId(initial?.variants?.[0]?.id ?? null);

    const localSimilar = initial
      ? getAllVehicles()
          .filter((item) => item.id !== initial.id)
          .sort((a, b) => {
            const scoreA =
              (a.bodyType === initial.bodyType ? 2 : 0) +
              (a.condition === initial.condition ? 1 : 0);
            const scoreB =
              (b.bodyType === initial.bodyType ? 2 : 0) +
              (b.condition === initial.condition ? 1 : 0);
            return scoreB - scoreA;
          })
          .slice(0, 3)
      : [];
    setSimilarVehicles(localSimilar);

    fetchVehicleByIdFromApi(id).then((liveVehicle) => {
      if (active && liveVehicle) {
        setVehicle(liveVehicle);
        setSelectedVariantId((prev) =>
          liveVehicle.variants?.some((v) => v.id === prev)
            ? prev
            : liveVehicle.variants?.[0]?.id ?? null
        );
      }
    });

    fetchSimilarVehiclesFromApi(id).then((liveSimilar) => {
      if (active && liveSimilar.length > 0) {
        setSimilarVehicles(liveSimilar.slice(0, 3));
      }
    });

    return () => {
      active = false;
    };
  }, [id]);

  if (!vehicle) {
    return (
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <EmptyState
          title="لم يتم العثور على السيارة المطلوبة"
          description="ربما تم تحديث الرابط أو إزالة السيارة من القائمة التوضيحية."
          actionLabel="تصفح السيارات المتاحة"
          actionTo="/new-cars"
        />
      </section>
    );
  }

  const selectedVariant =
    vehicle.variants?.find((v) => v.id === selectedVariantId) ??
    vehicle.variants?.[0] ??
    null;

  const scrollToCalculator = () => {
    calculatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectVariantAndScroll = (variantId: string) => {
    setSelectedVariantId(variantId);
    scrollToCalculator();
  };

  const listRoute = vehicle.condition === 'new' ? '/new-cars' : '/used-cars';
  const listLabel = vehicle.condition === 'new' ? 'السيارات الجديدة' : 'السيارات المستعملة';

  const specRows: { label: string; value: string; colorHex?: string }[] = [
    { label: 'الماركة', value: vehicle.brand },
    { label: 'الموديل', value: vehicle.model },
    { label: 'سنة الصنع', value: String(vehicle.year) },
    ...(selectedVariant?.nameAr || vehicle.trim
      ? [{ label: 'الفئة', value: selectedVariant?.nameAr ?? vehicle.trim ?? '' }]
      : []),
    { label: 'نمط الهيكل', value: BODY_TYPE_LABELS_AR[vehicle.bodyType] },
    {
      label: 'الحالة',
      value: vehicle.condition === 'new' ? 'جديدة (زيرو)' : 'مستعملة',
    },
    ...(vehicle.condition === 'used' && typeof vehicle.mileageKm === 'number'
      ? [{ label: 'العداد', value: formatMileage(vehicle.mileageKm) }]
      : []),
    ...(selectedVariant?.engine || vehicle.engineCapacity
      ? [{ label: 'سعة المحرك', value: selectedVariant?.engine ?? vehicle.engineCapacity ?? '' }]
      : []),
    ...(selectedVariant?.transmission || vehicle.transmission
      ? [
          {
            label: 'ناقل الحركة',
            value: selectedVariant?.transmission ?? vehicle.transmission ?? '',
          },
        ]
      : []),
    ...(vehicle.fuelType ? [{ label: 'نوع الوقود', value: vehicle.fuelType }] : []),
    ...(vehicle.exteriorColor
      ? [
          {
            label: 'اللون الخارجي',
            value: vehicle.exteriorColor,
            colorHex: vehicle.exteriorColorHex,
          },
        ]
      : []),
    ...(vehicle.interiorColor ? [{ label: 'المقصورة الداخلية', value: vehicle.interiorColor }] : []),
    ...(vehicle.warranty ? [{ label: 'الضمان', value: vehicle.warranty }] : []),
    ...(vehicle.conditionSummaryAr
      ? [{ label: 'تقييم الحالة', value: vehicle.conditionSummaryAr }]
      : []),
    ...(vehicle.serviceHistoryAr
      ? [{ label: 'سجل الصيانة', value: vehicle.serviceHistoryAr }]
      : []),
    ...vehicle.specs.map((s) => ({ label: s.labelAr, value: s.valueAr })),
  ];

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
        {/* Breadcrumb */}
        <nav
          aria-label="مسار التصفح"
          className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#71717A]"
        >
          <Link to="/" className="hover:text-[#0A0A0A] transition-colors">
            الرئيسية
          </Link>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <Link to={listRoute} className="hover:text-[#0A0A0A] transition-colors">
            {listLabel}
          </Link>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="text-[#0A0A0A] font-semibold">
            {vehicle.brand} {vehicle.model} {vehicle.year}
          </span>
        </nav>

        {/* Top Grid: Gallery + Sticky Conversion Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <VehicleGallery vehicle={vehicle} />
          </div>
          <div className="lg:col-span-5">
            <VehicleConversionPanel
              vehicle={vehicle}
              selectedVariant={selectedVariant}
              onJumpToCalculator={scrollToCalculator}
            />
          </div>
        </div>

        {/* 1. Pricing & Variants Installment Summary Card (Reference Screenshot 1) */}
        <div className="pt-8 border-t border-[#E4E4E1]">
          <VehiclePricingOverviewCard
            vehicle={vehicle}
            selectedVariantId={selectedVariant?.id ?? null}
            onSelectVariantForCalculator={handleSelectVariantAndScroll}
            onJumpToCalculator={scrollToCalculator}
          />
        </div>

        {/* 2. Interactive Down-Payment & Available Installment Options Calculator */}
        <div
          id="installment-calculator"
          ref={calculatorSectionRef}
          className="pt-8 border-t border-[#E4E4E1] scroll-mt-24"
        >
          <VehicleInstallmentCalculator
            vehicle={vehicle}
            selectedVariant={selectedVariant}
            onSelectVariant={setSelectedVariantId}
          />
        </div>

        {/* 3. Latest Price Changes History Table (Reference Screenshot 2) */}
        {vehicle.priceHistory && vehicle.priceHistory.length > 0 && (
          <div className="pt-8 border-t border-[#E4E4E1]">
            <VehiclePriceHistoryTable vehicle={vehicle} />
          </div>
        )}

        {/* 4. Customer Installment FAQ & Q&A */}
        <div className="pt-8 border-t border-[#E4E4E1]">
          <VehicleInstallmentFaq vehicle={vehicle} selectedVariant={selectedVariant} />
        </div>

        {/* 5. Technical Specifications Grid */}
        <section className="space-y-6 pt-8 border-t border-[#E4E4E1]">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
              <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
              <span>البيانات الفنية المتاحة</span>
            </span>
            <h2 className="text-2xl font-bold text-[#0A0A0A] mt-1">مواصفات السيارة</h2>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {specRows.map((spec, idx) => (
              <div
                key={`${spec.label}-${idx}`}
                className="rounded-xl border border-[#E4E4E1] bg-white p-4 flex items-center justify-between gap-4 shadow-[0_1px_6px_rgba(0,0,0,0.02)]"
              >
                <dt className="text-xs sm:text-sm text-[#71717A]">{spec.label}</dt>
                <dd className="text-xs sm:text-sm font-semibold text-[#0A0A0A] flex items-center gap-2 text-left">
                  {spec.colorHex && (
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/25 shrink-0"
                      style={{ backgroundColor: spec.colorHex }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{spec.value}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 6. Detailed Side-by-Side Variant Comparison Table */}
        {vehicle.variants && vehicle.variants.length > 1 && (
          <div className="pt-8 border-t border-[#E4E4E1]">
            <VariantComparisonTable
              vehicleTitle={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
              variants={vehicle.variants}
              selectedVariantId={selectedVariant?.id ?? null}
              onSelectVariant={setSelectedVariantId}
            />
          </div>
        )}

        {/* 7. Similar Vehicles */}
        {similarVehicles.length > 0 && (
          <section className="space-y-6 pt-8 border-t border-[#E4E4E1]">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
                <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
                <span>خيارات مقترحة</span>
              </span>
              <h2 className="text-2xl font-bold text-[#0A0A0A] mt-1">سيارات مشابهة قد تعجبك</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarVehicles.map((item) => (
                <VehicleCard key={item.id} vehicle={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
