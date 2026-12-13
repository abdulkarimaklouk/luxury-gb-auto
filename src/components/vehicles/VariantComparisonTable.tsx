import { useId } from 'react';
import type { VehicleVariant } from '../../types/vehicle';
import { formatPriceEGP } from '../../utils/formatters';

interface VariantComparisonTableProps {
  vehicleTitle: string;
  variants: VehicleVariant[];
  selectedVariantId: string | null;
  onSelectVariant: (variantId: string) => void;
}

export function VariantComparisonTable({
  vehicleTitle,
  variants,
  selectedVariantId,
  onSelectVariant,
}: VariantComparisonTableProps) {
  const captionId = useId();
  if (variants.length === 0) return null;

  const rows: {
    key: string;
    label: string;
    renderValue: (v: VehicleVariant) => string;
  }[] = [
    {
      key: 'officialPrice',
      label: 'السعر الرسمي',
      renderValue: (v) => formatPriceEGP(v.officialPriceEGP),
    },
    {
      key: 'marketPrice',
      label: 'سعر السوق',
      renderValue: (v) => formatPriceEGP(v.marketPriceEGP),
    },
    {
      key: 'downPayment',
      label: 'المقدم التقديري',
      renderValue: (v) => formatPriceEGP(v.downPaymentEGP),
    },
    {
      key: 'lowestInstallment',
      label: 'أقل قسط شهري',
      renderValue: (v) =>
        v.lowestInstallmentEGP
          ? `${formatPriceEGP(v.lowestInstallmentEGP)} / شهرياً`
          : 'غير متاح حالياً',
    },
    {
      key: 'engine',
      label: 'المحرك',
      renderValue: (v) => v.engine ?? 'غير متاح حالياً',
    },
    {
      key: 'transmission',
      label: 'ناقل الحركة',
      renderValue: (v) => v.transmission ?? 'غير متاح حالياً',
    },
    {
      key: 'highlights',
      label: 'أبرز التجهيزات',
      renderValue: (v) =>
        v.highlightsAr && v.highlightsAr.length > 0
          ? v.highlightsAr.join(' • ')
          : 'بحسب مواصفات الفئة',
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
            <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
            <span>مقارنة الفئات والأسعار</span>
          </span>
          <h2 className="text-2xl font-bold text-[#0A0A0A] mt-1">
            اختر الفئة المناسبة من {vehicleTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] mt-1">
            يتم عرض القيم المتاحة فقط في بيانات العرض التوضيحي — وتُؤكد العروض التمويلية عند التواصل.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="اختيار الفئة">
          {variants.map((variant) => {
            const active = selectedVariantId === variant.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => onSelectVariant(variant.id)}
                aria-pressed={active}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] border-b-2 border-b-[#C5A059]'
                    : 'bg-white text-[#52525B] border-[#D4D4D0] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
                }`}
              >
                {variant.nameEn}
              </button>
            );
          })}
        </div>
      </div>

      <div tabIndex={0} role="region" aria-labelledby={captionId} className="table-wrapper">
        <table className="comparison-table">
          <caption id={captionId} className="visually-hidden">
            جدول مقارنة الفئات والأسعار لـ {vehicleTitle}
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="p-4 text-xs sm:text-sm font-bold text-[#0A0A0A] border-b border-[#E4E4E1] min-w-[160px]"
              >
                المواصفة / القيمة
              </th>
              {variants.map((variant) => {
                const isSelected = selectedVariantId === variant.id;
                return (
                  <th
                    key={variant.id}
                    scope="col"
                    className={`p-4 text-xs sm:text-sm font-bold border-b min-w-[180px] ${
                      isSelected
                        ? 'text-white bg-[#0A0A0A] border-[#C5A059] border-t-2 border-t-[#C5A059]'
                        : 'text-[#0A0A0A] border-[#E4E4E1]'
                    }`}
                  >
                    <span className="block">{variant.nameAr}</span>
                    <span
                      className={`block text-[11px] font-normal mt-0.5 ${
                        isSelected ? 'text-[#C5A059]' : 'text-[#71717A]'
                      }`}
                    >
                      {variant.nameEn}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="hover:bg-[#FAFAFA]">
                <th
                  scope="row"
                  className="p-4 text-xs sm:text-sm font-semibold text-[#0A0A0A] border-b border-[#EFEFED]"
                >
                  {row.label}
                </th>
                {variants.map((variant) => {
                  const val = row.renderValue(variant);
                  const isUnavailable = val === 'غير متاح حالياً';
                  const isSelected = selectedVariantId === variant.id;
                  return (
                    <td
                      key={`${row.key}-${variant.id}`}
                      data-label={`${variant.nameEn}:`}
                      className={`p-4 text-xs sm:text-sm border-b border-[#EFEFED] tabular-nums ${
                        isSelected ? 'bg-[#FAF8F2]' : ''
                      } ${isUnavailable ? 'text-[#71717A] italic' : 'text-[#0A0A0A] font-medium'}`}
                    >
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
