import { CalendarCheck, FileSignature, Info, MessageCircle, ShieldCheck } from 'lucide-react';
import { DEALERSHIP_CONFIG } from '../../config/dealership';
import type { VehicleRecord, VehicleVariant } from '../../types/vehicle';
import { formatMileage, formatPriceEGP } from '../../utils/formatters';
import { buildVehicleInquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { Button } from '../ui/Button';

interface VehicleConversionPanelProps {
  vehicle: VehicleRecord;
  selectedVariant?: VehicleVariant | null;
}

const AVAILABILITY_LABEL = {
  available: { text: 'متاحة للاستفسار والمعاينة', classes: 'text-[#6FE39B] bg-[#1B7F45]/20 border-[#1B7F45]/40' },
  reserved: { text: 'محجوزة مبدئياً', classes: 'text-[#E7D5A3] bg-[#D4BD82]/15 border-[#D4BD82]/40' },
  inquiry: { text: 'التوافر بالتنسيق المسبق', classes: 'text-[#B8B4AA] bg-white/5 border-white/15' },
};

export function VehicleConversionPanel({
  vehicle,
  selectedVariant,
}: VehicleConversionPanelProps) {
  const variantQuery = selectedVariant
    ? `?variant=${encodeURIComponent(selectedVariant.nameAr)}`
    : '';

  const officialPrice = selectedVariant?.officialPriceEGP ?? vehicle.priceEGP;
  const marketPrice = selectedVariant?.marketPriceEGP ?? vehicle.marketPriceEGP;
  const availabilityInfo = AVAILABILITY_LABEL[vehicle.availability];

  return (
    <aside className="lg:sticky lg:top-24 rounded-3xl border border-[#D4BD82]/30 bg-[#141418] p-6 sm:p-7 space-y-6 shadow-2xl">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold border ${
              vehicle.condition === 'new'
                ? 'bg-[#D4BD82] text-[#111111] border-[#E7D5A3]'
                : 'bg-[#1E1E24] text-[#F4F3EF] border-[#D4BD82]/40'
            }`}
          >
            {vehicle.condition === 'new' ? 'سيارة جديدة — زيرو' : 'سيارة مستعملة'}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-medium border ${availabilityInfo.classes}`}>
            {availabilityInfo.text}
          </span>
        </div>

        <div>
          <p className="text-xs text-[#D4BD82] font-semibold">
            {vehicle.brand} • موديل {vehicle.year}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F3EF] mt-1">
            {vehicle.brand} {vehicle.model}
          </h1>
          {(selectedVariant?.nameAr || vehicle.trim) && (
            <p className="text-sm text-[#B8B4AA] mt-1">
              الفئة: {selectedVariant?.nameAr ?? vehicle.trim}
            </p>
          )}
          <p className="text-[11px] text-[#B8B4AA]/75 mt-1" dir="ltr">
            Ref: {vehicle.id}
          </p>
        </div>
      </div>

      {/* Pricing Presentation */}
      <div className="rounded-2xl border border-white/10 bg-[#101014] p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-[#B8B4AA]">
            {selectedVariant ? 'السعر الرسمي للفئة' : 'السعر الاسترشادي'}
          </span>
          <span className="text-2xl font-bold text-[#D4BD82]">
            {officialPrice
              ? formatPriceEGP(officialPrice)
              : vehicle.officialPriceRangeEGP
              ? `${formatPriceEGP(vehicle.officialPriceRangeEGP[0])} - ${formatPriceEGP(
                  vehicle.officialPriceRangeEGP[1]
                )}`
              : 'السعر عند الاستفسار'}
          </span>
        </div>

        {vehicle.officialPriceRangeEGP && !selectedVariant && (
          <div className="flex items-center justify-between text-xs text-[#B8B4AA] pt-2 border-t border-white/10">
            <span>النطاق الرسمي للفئات</span>
            <span className="text-[#F4F3EF]">
              {formatPriceEGP(vehicle.officialPriceRangeEGP[0])} —{' '}
              {formatPriceEGP(vehicle.officialPriceRangeEGP[1])}
            </span>
          </div>
        )}

        {marketPrice && (
          <div className="flex items-center justify-between text-xs text-[#B8B4AA] pt-2 border-t border-white/10">
            <span>سعر السوق (استرشادي)</span>
            <span className="text-[#F4F3EF]">{formatPriceEGP(marketPrice)}</span>
          </div>
        )}

        {vehicle.condition === 'used' && typeof vehicle.mileageKm === 'number' && (
          <div className="flex items-center justify-between text-xs text-[#B8B4AA] pt-2 border-t border-white/10">
            <span>العداد المقطوع</span>
            <span className="text-[#F4F3EF] font-medium">{formatMileage(vehicle.mileageKm)}</span>
          </div>
        )}

        {vehicle.warranty && (
          <div className="flex items-center justify-between text-xs text-[#B8B4AA] pt-2 border-t border-white/10">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D4BD82]" aria-hidden="true" />
              <span>الضمان</span>
            </span>
            <span className="text-[#F4F3EF]">{vehicle.warranty}</span>
          </div>
        )}

        {vehicle.showroomOfferNoteAr && (
          <p className="text-xs text-[#D4BD82] pt-2 border-t border-white/10 leading-relaxed">
            {vehicle.showroomOfferNoteAr}
          </p>
        )}
      </div>

      {/* 3 Primary Conversion Actions */}
      <div className="space-y-3">
        <Button
          to={`/booking/inspection/${vehicle.id}${variantQuery}`}
          variant="primary"
          size="lg"
          className="w-full"
        >
          <CalendarCheck className="h-5 w-5" aria-hidden="true" />
          <span>حجز معاينة</span>
        </Button>

        <Button
          to={`/booking/contract/${vehicle.id}${variantQuery}`}
          variant="secondary"
          size="lg"
          className="w-full"
        >
          <FileSignature className="h-5 w-5 text-[#D4BD82]" aria-hidden="true" />
          <span>حجز موعد للعقد</span>
        </Button>

        <Button
          href={buildWhatsAppUrl(buildVehicleInquiryMessage(vehicle, selectedVariant))}
          target="_blank"
          rel="noopener noreferrer"
          variant="whatsapp"
          size="lg"
          className="w-full"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>الاستفسار عبر واتساب</span>
        </Button>
      </div>

      <div className="space-y-2 text-[11px] text-[#B8B4AA] leading-relaxed border-t border-white/10 pt-4">
        {vehicle.dataDisclaimerAr && (
          <p className="flex items-start gap-1.5">
            <Info className="h-3.5 w-3.5 text-[#D4BD82] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{vehicle.dataDisclaimerAr}</span>
          </p>
        )}
        <p>{DEALERSHIP_CONFIG.whatsapp.noteAr}</p>
      </div>
    </aside>
  );
}
