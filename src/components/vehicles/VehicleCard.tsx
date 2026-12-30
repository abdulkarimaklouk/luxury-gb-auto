import { ArrowLeft, Calculator, Fuel, Gauge, Heart, Scale, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCompare } from '../../context/CompareContext';
import { useFavorites } from '../../context/FavoritesContext';
import type { VehicleRecord } from '../../types/vehicle';
import { BODY_TYPE_SHORT_AR, formatMileage, formatPriceEGP } from '../../utils/formatters';
import { getVehicleQuickInstallmentSummary } from '../../utils/installmentCalculator';

interface VehicleCardProps {
  vehicle: VehicleRecord;
}

/** Compact Arabic-safe transmission label: keeps the Latin suffix short so RTL ellipsis never clips mid-token. */
function formatCardTransmission(raw?: string): string {
  if (!raw) return 'أوتوماتيك';
  const match = raw.match(/^(أوتوماتيك)\s+(\d+G|CVT|DSG|DCT|7DCT|7DSG|S-Tronic)/i);
  if (match) return `${match[1]} ${match[2]}`;
  return raw;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isCompared, toggleCompare } = useCompare();
  const saved = isFavorite(vehicle.id);
  const compared = isCompared(vehicle.id);
  const primaryImage = vehicle.images[0];
  const isNew = vehicle.condition === 'new';
  const quickInstallment = getVehicleQuickInstallmentSummary(vehicle);

  const priceDisplay = vehicle.priceEGP
    ? formatPriceEGP(vehicle.priceEGP)
    : vehicle.officialPriceRangeEGP
    ? `تبدأ من ${formatPriceEGP(vehicle.officialPriceRangeEGP[0])}`
    : 'السعر عند الاستفسار';

  return (
    <article className="group relative rounded-xl border border-[#E4E4E1] bg-white overflow-hidden transition-all duration-300 hover:border-[#0A0A0A]/45 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] flex flex-col">
      <Link
        to={`/vehicles/${vehicle.id}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#111113] block"
      >
        {primaryImage && (
          <img
            src={primaryImage.src}
            alt={primaryImage.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20 pointer-events-none"
          aria-hidden="true"
        />

        <div className="absolute top-3 right-3 flex flex-wrap gap-2">
          <span
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md border ${
              isNew
                ? 'bg-[#0A0A0A] text-white border-white/20'
                : 'bg-white/95 text-[#0A0A0A] border-black/10'
            }`}
          >
            {isNew ? 'زيرو — جديدة' : 'مستعملة'}
          </span>
          {vehicle.isRealDealershipShowcase ? (
            <span className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium bg-black/80 text-white border border-[#C5A059]/60 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C5A059]" aria-hidden="true" />
              <span>من المعرض</span>
            </span>
          ) : (
            <span className="rounded-md px-2.5 py-1 text-[11px] font-medium bg-black/70 text-white/85 border border-white/15 backdrop-blur-md">
              نموذج عرض
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-medium text-white border border-white/15 backdrop-blur-sm">
          {BODY_TYPE_SHORT_AR[vehicle.bodyType]}
        </div>
      </Link>

      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void toggleFavorite(vehicle.id)}
          aria-label={
            saved
              ? `إزالة ${vehicle.brand} ${vehicle.model} من المفضلة`
              : `إضافة ${vehicle.brand} ${vehicle.model} إلى المفضلة`
          }
          aria-pressed={saved}
          title={saved ? 'محفوظة في المفضلة' : 'حفظ في المفضلة'}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
            saved
              ? 'bg-[#0A0A0A] border-[#C5A059] text-[#C5A059]'
              : 'bg-black/65 border-white/20 text-white hover:border-[#C5A059] hover:text-[#C5A059]'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => toggleCompare(vehicle.id)}
          aria-label={
            compared
              ? `إزالة ${vehicle.brand} ${vehicle.model} من المقارنة`
              : `إضافة ${vehicle.brand} ${vehicle.model} إلى المقارنة`
          }
          aria-pressed={compared}
          title={compared ? 'مضافة للمقارنة' : 'أضف للمقارنة'}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
            compared
              ? 'bg-[#C5A059] border-[#C5A059] text-[#0A0A0A]'
              : 'bg-black/65 border-white/20 text-white hover:border-[#C5A059] hover:text-[#C5A059]'
          }`}
        >
          <Scale className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold tracking-wide text-[#9A7835] uppercase">
              {vehicle.brand}
            </span>
            <span className="text-[#71717A] tabular-nums">موديل {vehicle.year}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0A0A0A] leading-snug">
            <Link
              to={`/vehicles/${vehicle.id}`}
              className="hover:text-[#9A7835] transition-colors"
            >
              {vehicle.brand} {vehicle.model}
              {vehicle.trim ? ` — ${vehicle.trim}` : ''}
            </Link>
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#EFEFED] text-xs text-[#52525B]">
          <div className="flex items-center gap-1.5 truncate">
            <Gauge className="h-3.5 w-3.5 text-[#0A0A0A]/75 shrink-0" aria-hidden="true" />
            <span className="truncate tabular-nums">
              {isNew ? '0 كم' : formatMileage(vehicle.mileageKm)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Fuel className="h-3.5 w-3.5 text-[#0A0A0A]/75 shrink-0" aria-hidden="true" />
            <span
              className="truncate min-w-0"
              title={vehicle.transmission ?? vehicle.fuelType ?? 'أوتوماتيك'}
            >
              <bdi>{formatCardTransmission(vehicle.transmission ?? vehicle.fuelType)}</bdi>
            </span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0A0A0A]/75 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {vehicle.conditionSummaryAr ?? (isNew ? 'ضمان الوكيل' : 'مفحوصة')}
            </span>
          </div>
        </div>

        {/* Quick Installment Strip on Every Card */}
        <div className="rounded-lg bg-[#FAF8F2] border border-[#E6D4A7]/70 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A0A0A] tabular-nums">
            <Calculator className="h-3.5 w-3.5 text-[#9A7835] shrink-0" aria-hidden="true" />
            <span>مقدم من {formatPriceEGP(quickInstallment.minDownPaymentEGP)}</span>
          </span>
          <span className="font-bold text-[#9A7835] tabular-nums">
            {formatPriceEGP(quickInstallment.lowestMonthlyEGP)} / شهر
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <div>
            <span className="block text-[11px] text-[#71717A]">السعر الاسترشادي</span>
            <span className="text-base sm:text-lg font-bold text-[#0A0A0A] tabular-nums">
              {priceDisplay}
            </span>
          </div>
          <Link
            to={`/vehicles/${vehicle.id}`}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg bg-[#0A0A0A] text-white border border-[#0A0A0A] text-xs sm:text-sm font-semibold hover:bg-[#1E1E22] hover:border-[#C5A059] transition-colors"
          >
            <span>التفاصيل والتقسيط</span>
            <ArrowLeft className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
