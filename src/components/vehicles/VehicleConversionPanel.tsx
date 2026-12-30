import { useState } from 'react';
import {
  Calculator,
  CalendarCheck,
  FileSignature,
  Heart,
  Info,
  MessageSquareText,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { DEALERSHIP_CONFIG } from '../../config/dealership';
import { useCompare } from '../../context/CompareContext';
import { useFavorites } from '../../context/FavoritesContext';
import type { VehicleRecord, VehicleVariant } from '../../types/vehicle';
import { formatMileage, formatPriceEGP } from '../../utils/formatters';
import { getVehicleQuickInstallmentSummary } from '../../utils/installmentCalculator';
import { buildVehicleWhatsAppUrl } from '../../utils/whatsapp';
import { Button } from '../ui/Button';
import { WhatsAppButton } from '../ui/WhatsAppButton';
import { VehicleInquiryModal } from './VehicleInquiryModal';

interface VehicleConversionPanelProps {
  vehicle: VehicleRecord;
  selectedVariant?: VehicleVariant | null;
  onJumpToCalculator?: () => void;
}

const AVAILABILITY_LABEL = {
  available: {
    text: 'متاحة للاستفسار والمعاينة',
    classes: 'text-[#0F5132] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  reserved: {
    text: 'محجوزة مبدئياً',
    classes: 'text-[#9A7835] bg-[#FAF6EC] border-[#E6D4A7]',
  },
  inquiry: {
    text: 'التوافر بالتنسيق المسبق',
    classes: 'text-[#52525B] bg-[#F7F7F5] border-[#E4E4E1]',
  },
};

export function VehicleConversionPanel({
  vehicle,
  selectedVariant,
  onJumpToCalculator,
}: VehicleConversionPanelProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isCompared, toggleCompare } = useCompare();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const saved = isFavorite(vehicle.id);
  const compared = isCompared(vehicle.id);
  const variantQuery = selectedVariant
    ? `?variant=${encodeURIComponent(selectedVariant.nameAr)}`
    : '';

  const officialPrice = selectedVariant?.officialPriceEGP ?? vehicle.priceEGP;
  const marketPrice = selectedVariant?.marketPriceEGP ?? vehicle.marketPriceEGP;
  const availabilityInfo = AVAILABILITY_LABEL[vehicle.availability];
  const quickInstallment = getVehicleQuickInstallmentSummary(vehicle, selectedVariant);

  return (
    <aside className="lg:sticky lg:top-24 rounded-xl border border-[#E4E4E1] bg-white p-6 sm:p-7 space-y-6 shadow-[0_8px_30px_rgba(0,0,0,0.05)]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-md px-3 py-1 text-xs font-semibold border ${
              vehicle.condition === 'new'
                ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                : 'bg-[#F7F7F5] text-[#0A0A0A] border-[#D4D4D0]'
            }`}
          >
            {vehicle.condition === 'new' ? 'سيارة جديدة — زيرو' : 'سيارة مستعملة'}
          </span>
          <span className={`rounded-md px-3 py-1 text-xs font-medium border ${availabilityInfo.classes}`}>
            {availabilityInfo.text}
          </span>
        </div>

        <div>
          <p className="text-xs text-[#9A7835] font-semibold uppercase tracking-wide tabular-nums">
            {vehicle.brand} • موديل {vehicle.year}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0A0A0A] mt-1">
            {vehicle.brand} {vehicle.model}
          </h1>
          {(selectedVariant?.nameAr || vehicle.trim) && (
            <p className="text-sm text-[#52525B] mt-1">
              الفئة: {selectedVariant?.nameAr ?? vehicle.trim}
            </p>
          )}
          <p className="text-[11px] text-[#71717A] mt-1" dir="ltr">
            Ref: {vehicle.id}
          </p>
        </div>
      </div>

      {/* Pricing & Quick Installment Snapshot */}
      <div className="rounded-xl border border-[#E4E4E1] bg-[#F7F7F5] p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-[#52525B]">
            {selectedVariant ? 'السعر الرسمي للفئة' : 'السعر الاسترشادي'}
          </span>
          <span className="text-2xl font-bold text-[#0A0A0A] tabular-nums">
            {officialPrice
              ? formatPriceEGP(officialPrice)
              : vehicle.officialPriceRangeEGP
              ? `${formatPriceEGP(vehicle.officialPriceRangeEGP[0])} - ${formatPriceEGP(
                  vehicle.officialPriceRangeEGP[1]
                )}`
              : 'السعر عند الاستفسار'}
          </span>
        </div>

        {/* Highlighted Quick Installment Row */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E4E4E1]">
          <div className="rounded-lg bg-white border border-[#E4E4E1] px-3 py-2">
            <span className="block text-[11px] text-[#71717A]">
              أقل مُقدم ({quickInstallment.minDownPaymentPercent}%)
            </span>
            <span className="block text-xs sm:text-sm font-bold text-[#9A7835] tabular-nums mt-0.5">
              {formatPriceEGP(quickInstallment.minDownPaymentEGP)}
            </span>
          </div>
          <div className="rounded-lg bg-white border border-[#E4E4E1] px-3 py-2">
            <span className="block text-[11px] text-[#71717A]">أقل قسط شهري</span>
            <span className="block text-xs sm:text-sm font-bold text-[#0A0A0A] tabular-nums mt-0.5">
              {formatPriceEGP(quickInstallment.lowestMonthlyEGP)}
            </span>
          </div>
        </div>

        {onJumpToCalculator && (
          <button
            type="button"
            onClick={onJumpToCalculator}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#FAF6EC] border border-[#C5A059]/60 px-3 py-2 text-xs font-bold text-[#0A0A0A] hover:bg-[#C5A059]/25 transition-colors cursor-pointer"
          >
            <Calculator className="h-3.5 w-3.5 text-[#9A7835]" aria-hidden="true" />
            <span>احسب مقدمك وخيارات التقسيط المتاحة ↓</span>
          </button>
        )}

        {marketPrice && (
          <div className="flex items-center justify-between text-xs text-[#52525B] pt-2 border-t border-[#E4E4E1]">
            <span>سعر السوق (استرشادي)</span>
            <span className="text-[#0A0A0A] font-medium tabular-nums">
              {formatPriceEGP(marketPrice)}
            </span>
          </div>
        )}

        {vehicle.condition === 'used' && typeof vehicle.mileageKm === 'number' && (
          <div className="flex items-center justify-between text-xs text-[#52525B] pt-2 border-t border-[#E4E4E1]">
            <span>العداد المقطوع</span>
            <span className="text-[#0A0A0A] font-semibold tabular-nums">
              {formatMileage(vehicle.mileageKm)}
            </span>
          </div>
        )}

        {vehicle.warranty && (
          <div className="flex items-center justify-between text-xs text-[#52525B] pt-2 border-t border-[#E4E4E1]">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
              <span>الضمان</span>
            </span>
            <span className="text-[#0A0A0A] font-medium">{vehicle.warranty}</span>
          </div>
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
          <CalendarCheck className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
          <span>حجز معاينة</span>
        </Button>

        <Button
          to={`/booking/contract/${vehicle.id}${variantQuery}`}
          variant="secondary"
          size="lg"
          className="w-full"
        >
          <FileSignature className="h-5 w-5 text-[#0A0A0A]" aria-hidden="true" />
          <span>حجز موعد للعقد</span>
        </Button>

        <WhatsAppButton
          href={buildVehicleWhatsAppUrl(vehicle, selectedVariant)}
          label="الاستفسار عبر واتساب"
          size="lg"
          className="w-full"
        />

        <button
          type="button"
          onClick={() => setInquiryOpen(true)}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg border border-[#D4D4D0] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#0A0A0A] hover:border-[#0A0A0A] hover:bg-white transition-colors cursor-pointer"
        >
          <MessageSquareText className="h-4 w-4 text-[#9A7835]" aria-hidden="true" />
          <span>إرسال استفسار مباشر للمعرض</span>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => void toggleFavorite(vehicle.id)}
            aria-pressed={saved}
            className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              saved
                ? 'bg-[#FAF6EC] border-[#C5A059] text-[#0A0A0A]'
                : 'bg-white border-[#E4E4E1] text-[#0A0A0A] hover:border-[#0A0A0A]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${saved ? 'fill-[#C5A059] text-[#C5A059]' : 'text-[#52525B]'}`}
              aria-hidden="true"
            />
            <span>{saved ? 'في المفضلة' : 'حفظ بالمفضلة'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(vehicle.id)}
            aria-pressed={compared}
            className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              compared
                ? 'bg-[#0A0A0A] border-[#C5A059] text-white'
                : 'bg-white border-[#E4E4E1] text-[#0A0A0A] hover:border-[#0A0A0A]'
            }`}
          >
            <Scale
              className={`h-4 w-4 ${compared ? 'text-[#C5A059]' : 'text-[#52525B]'}`}
              aria-hidden="true"
            />
            <span>{compared ? 'مضافة للمقارنة' : 'أضف للمقارنة'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-2 text-[11px] text-[#71717A] leading-relaxed border-t border-[#EFEFED] pt-4">
        {vehicle.dataDisclaimerAr && (
          <p className="flex items-start gap-1.5">
            <Info className="h-3.5 w-3.5 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{vehicle.dataDisclaimerAr}</span>
          </p>
        )}
        <p>{DEALERSHIP_CONFIG.whatsapp.noteAr}</p>
      </div>

      <VehicleInquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        vehicle={vehicle}
        selectedVariant={selectedVariant}
      />
    </aside>
  );
}
