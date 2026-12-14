import { useId } from 'react';
import { Calculator, Check, ShieldCheck } from 'lucide-react';
import type { VehicleRecord } from '../../types/vehicle';
import { formatPriceEGP } from '../../utils/formatters';

interface VehiclePricingOverviewCardProps {
  vehicle: VehicleRecord;
  selectedVariantId: string | null;
  onSelectVariantForCalculator: (variantId: string) => void;
  onJumpToCalculator: () => void;
}

function formatRangeEGP(range?: [number, number] | null, fallback?: number | null): string {
  if (range && range[0] > 0 && range[1] > 0) {
    if (range[0] === range[1]) return formatPriceEGP(range[0]);
    return `${formatPriceEGP(range[0])} - ${formatPriceEGP(range[1])}`;
  }
  return formatPriceEGP(fallback);
}

export function VehiclePricingOverviewCard({
  vehicle,
  selectedVariantId,
  onSelectVariantForCalculator,
  onJumpToCalculator,
}: VehiclePricingOverviewCardProps) {
  const tableCaptionId = useId();
  const variants = vehicle.variants ?? [];
  const primaryImage = vehicle.images[0];

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
            <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
            <span>دليل الأسعار وأقل مقدم تقسيط</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0A0A0A] mt-1">
            سعر وتقسيط {vehicle.brandAr} {vehicle.modelAr} {vehicle.year} في مصر
          </h2>
        </div>

        <button
          type="button"
          onClick={onJumpToCalculator}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-lg bg-[#0A0A0A] text-white border border-[#0A0A0A] px-4 py-2.5 text-xs sm:text-sm font-semibold hover:bg-[#1C1C20] hover:border-[#C5A059] transition-colors cursor-pointer"
        >
          <Calculator className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
          <span>احسب مقدمك وخياراتك الآن</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#E4E4E1] bg-white overflow-hidden shadow-[0_6px_28px_rgba(0,0,0,0.04)]">
        {/* Top Vehicle Pricing Summary Header (Reference Screenshot 1 Layout) */}
        <div className="p-6 sm:p-8 border-b border-[#E4E4E1] bg-gradient-to-b from-white to-[#FAF9F6]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Vehicle Preview Thumbnail */}
            <div className="lg:col-span-4">
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#111113] border border-[#E4E4E1]">
                {primaryImage && (
                  <img
                    src={primaryImage.src}
                    alt={primaryImage.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute top-3 right-3 rounded-md bg-black/80 text-white border border-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-xs">
                  {vehicle.condition === 'new' ? 'زيرو — جديدة' : 'مستعملة معتمدة'}
                </span>
              </div>
            </div>

            {/* Official Price, Market Price, and Warranty Summary */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0A0A0A]">
                    {vehicle.brandAr} {vehicle.modelAr} {vehicle.year}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#71717A] mt-0.5">
                    {vehicle.brand} {vehicle.model} • {vehicle.engineCapacity ?? 'مواصفات قياسية'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EC] border border-[#C5A059]/45 px-3 py-1 text-xs font-semibold text-[#9A7835]">
                  <span>متاح تقسيط فوري لكافة الفئات</span>
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="rounded-xl border border-[#E4E4E1] bg-white p-4">
                  <dt className="text-xs text-[#71717A]">السعر الرسمي</dt>
                  <dd className="mt-1.5 text-base sm:text-lg font-bold text-[#0A0A0A] tabular-nums">
                    {formatRangeEGP(vehicle.officialPriceRangeEGP, vehicle.priceEGP)}
                  </dd>
                </div>

                <div className="rounded-xl border border-[#E4E4E1] bg-white p-4">
                  <dt className="text-xs text-[#71717A]">السعر في السوق</dt>
                  <dd className="mt-1.5 text-base sm:text-lg font-bold text-[#0A0A0A] tabular-nums">
                    {formatRangeEGP(
                      vehicle.marketPriceRangeEGP,
                      vehicle.marketPriceEGP ?? vehicle.priceEGP
                    )}
                  </dd>
                </div>

                <div className="rounded-xl border border-[#E4E4E1] bg-white p-4">
                  <dt className="text-xs text-[#71717A] inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                    <span>الضمان</span>
                  </dt>
                  <dd className="mt-1.5 text-sm sm:text-base font-bold text-[#0A0A0A]">
                    {vehicle.warranty ?? '100,000 كم / 5 سنوات'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Trims / Variants Installment Table ("الأصناف") */}
        {variants.length > 0 && (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby={tableCaptionId}
            className="table-wrapper !border-0 !rounded-none !shadow-none"
          >
            <table className="pricing-data-table">
              <caption id={tableCaptionId} className="visually-hidden">
                جدول أسعار وفئات ومقدمات تقسيط {vehicle.brandAr} {vehicle.modelAr} {vehicle.year}
              </caption>
              <thead>
                <tr className="border-b border-[#E4E4E1] text-xs font-bold text-[#52525B]">
                  <th scope="col" className="py-3.5 px-5 text-right">
                    الأصناف
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-right">
                    السعر الرسمي
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-right">
                    السعر في السوق
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-right">
                    أقل مُقدم
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-right">
                    أقل قسط
                  </th>
                  <th scope="col" className="py-3.5 px-5 text-left">
                    حاسبة التقسيط
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFED]">
                {variants.map((variant) => {
                  const isSelected = selectedVariantId === variant.id;
                  const marketText = variant.marketPriceRangeEGP
                    ? `${formatPriceEGP(variant.marketPriceRangeEGP[0])} - ${formatPriceEGP(
                        variant.marketPriceRangeEGP[1]
                      )}`
                    : formatPriceEGP(variant.marketPriceEGP ?? variant.officialPriceEGP);

                  return (
                    <tr
                      key={variant.id}
                      className={`transition-colors ${
                        isSelected ? 'bg-[#FAF8F2]' : 'hover:bg-[#FAFAFA]'
                      }`}
                    >
                      <td data-label="الصنف" className="py-4 px-5">
                        <div className="font-bold text-sm text-[#0A0A0A]">
                          {vehicle.brandAr} {vehicle.modelAr} {vehicle.year} — {variant.nameAr}
                        </div>
                        <div className="text-xs text-[#71717A] mt-0.5">
                          {[variant.engine, variant.transmission].filter(Boolean).join(' • ')}
                        </div>
                      </td>

                      <td
                        data-label="السعر الرسمي"
                        className="py-4 px-4 text-sm font-bold text-[#0A0A0A] tabular-nums whitespace-nowrap"
                      >
                        {formatPriceEGP(variant.officialPriceEGP)}
                      </td>

                      <td
                        data-label="السعر في السوق"
                        className="py-4 px-4 text-sm font-semibold text-[#27272A] tabular-nums whitespace-nowrap"
                      >
                        {marketText}
                      </td>

                      <td
                        data-label="أقل مُقدم"
                        className="py-4 px-4 text-sm font-bold text-[#9A7835] tabular-nums whitespace-nowrap"
                      >
                        {formatPriceEGP(variant.downPaymentEGP)}
                      </td>

                      <td
                        data-label="أقل قسط"
                        className="py-4 px-4 text-sm font-bold text-[#0A0A0A] tabular-nums whitespace-nowrap"
                      >
                        {formatPriceEGP(variant.lowestInstallmentEGP)}
                        <span className="text-[11px] font-normal text-[#71717A]"> / شهر</span>
                      </td>

                      <td data-label="الإجراء" className="py-4 px-5 text-left">
                        <button
                          type="button"
                          onClick={() => onSelectVariantForCalculator(variant.id)}
                          aria-pressed={isSelected}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                              : 'bg-[#F7F7F5] text-[#0A0A0A] border-[#D4D4D0] hover:border-[#0A0A0A] hover:bg-white'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                              <span>محددة بالحاسبة</span>
                            </>
                          ) : (
                            <>
                              <Calculator className="h-3.5 w-3.5 text-[#9A7835]" aria-hidden="true" />
                              <span>احسب قسطها</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
