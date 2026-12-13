import { ArrowLeft, Fuel, Gauge, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { VehicleRecord } from '../../types/vehicle';
import { BODY_TYPE_SHORT_AR, formatMileage, formatPriceEGP } from '../../utils/formatters';

interface VehicleCardProps {
  vehicle: VehicleRecord;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const primaryImage = vehicle.images[0];
  const isNew = vehicle.condition === 'new';

  const priceDisplay = vehicle.priceEGP
    ? formatPriceEGP(vehicle.priceEGP)
    : vehicle.officialPriceRangeEGP
    ? `تبدأ من ${formatPriceEGP(vehicle.officialPriceRangeEGP[0])}`
    : 'السعر عند الاستفسار';

  return (
    <article className="group rounded-2xl border border-white/10 bg-[#16161B] overflow-hidden transition-all duration-300 hover:border-[#D4BD82]/45 hover:-translate-y-1 flex flex-col">
      <Link
        to={`/vehicles/${vehicle.id}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#101014] block"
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
          className="absolute inset-0 bg-gradient-to-t from-[#0E0E10]/85 via-transparent to-black/25 pointer-events-none"
          aria-hidden="true"
        />

        <div className="absolute top-3 right-3 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md border ${
              isNew
                ? 'bg-[#D4BD82] text-[#111111] border-[#E7D5A3]'
                : 'bg-[#141418]/85 text-[#F4F3EF] border-[#D4BD82]/40'
            }`}
          >
            {isNew ? 'زيرو — جديدة' : 'مستعملة'}
          </span>
          {vehicle.isRealDealershipShowcase ? (
            <span className="rounded-full px-2.5 py-1 text-[11px] font-medium bg-black/75 text-[#D4BD82] border border-[#D4BD82]/30 backdrop-blur-md">
              من المعرض
            </span>
          ) : (
            <span className="rounded-full px-2.5 py-1 text-[11px] font-medium bg-black/70 text-[#B8B4AA] border border-white/15 backdrop-blur-md">
              نموذج عرض
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-medium text-[#F4F3EF] border border-white/10 backdrop-blur-sm">
          {BODY_TYPE_SHORT_AR[vehicle.bodyType]}
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#B8B4AA]">
            <span className="font-medium text-[#D4BD82]">{vehicle.brand}</span>
            <span>موديل {vehicle.year}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#F4F3EF] leading-snug">
            <Link
              to={`/vehicles/${vehicle.id}`}
              className="hover:text-[#D4BD82] transition-colors"
            >
              {vehicle.brand} {vehicle.model}
              {vehicle.trim ? ` — ${vehicle.trim}` : ''}
            </Link>
          </h3>
          {vehicle.showroomOfferNoteAr && (
            <p className="mt-1.5 text-xs text-[#D4BD82]/90 line-clamp-1">
              {vehicle.showroomOfferNoteAr}
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/10 text-xs text-[#B8B4AA]">
          <div className="flex items-center gap-1.5 truncate">
            <Gauge className="h-3.5 w-3.5 text-[#D4BD82] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {isNew ? '0 كم' : formatMileage(vehicle.mileageKm)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Fuel className="h-3.5 w-3.5 text-[#D4BD82] shrink-0" aria-hidden="true" />
            <span className="truncate">{vehicle.transmission ?? vehicle.fuelType ?? 'أوتوماتيك'}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D4BD82] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {vehicle.conditionSummaryAr ?? (isNew ? 'ضمان الوكيل' : 'مفحوصة')}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div>
            <span className="block text-[11px] text-[#B8B4AA]">السعر الاسترشادي</span>
            <span className="text-base sm:text-lg font-bold text-[#F4F3EF]">
              {priceDisplay}
            </span>
          </div>
          <Link
            to={`/vehicles/${vehicle.id}`}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#D4BD82]/12 border border-[#D4BD82]/35 text-xs sm:text-sm font-semibold text-[#D4BD82] hover:bg-[#D4BD82] hover:text-[#111111] transition-colors"
          >
            <span>التفاصيل</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
