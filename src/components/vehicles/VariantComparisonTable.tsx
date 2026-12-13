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
        v.lowestInstallmentEGP ? `${formatPriceEGP(v.lowestInstallmentEGP)} / شهرياً` : 'غير متاح حالياً',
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
          <span className="text-xs font-semibold tracking-wider text-[#D4BD82] uppercase">
            مقارنة الفئات والأسعار
          </span>
          <h2 className="text-2xl font-bold text-[#F4F3EF] mt-1">
            اختر الفئة المناسبة من {vehicleTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#B8B4AA] mt-1">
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
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4BD82] text-[#111111] border-[#D4BD82]'
                    : 'bg-[#16161B] text-[#F4F3EF] border-white/15 hover:border-[#D4BD82]/45'
                }`}
              >
                {variant.nameEn}
              </button>
            );
          })}
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="table-wrapper"
      >
        <table className="comparison-table">
          <caption id={captionId} className="visually-hidden">
            جدول مقارنة الفئات والأسعار لـ {vehicleTitle}
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="p-4 text-xs sm:text-sm font-bold text-[#D4BD82] border-b border-white/10 min-w-[160px]"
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
                        ? 'text-[#D4BD82] border-[#D4BD82] bg-[#24232A]'
                        : 'text-[#F4F3EF] border-white/10'
                    }`}
                  >
                    <span className="block">{variant.nameAr}</span>
                    <span className="block text-[11px] font-normal text-[#B8B4AA] mt-0.5">
                      {variant.nameEn}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="hover:bg-white/[0.02]">
                <th
                  scope="row"
                  className="p-4 text-xs sm:text-sm font-semibold text-[#F4F3EF] border-b border-white/10"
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
                      className={`p-4 text-xs sm:text-sm border-b border-white/10 ${
                        isSelected ? 'bg-[#D4BD82]/[0.05]' : ''
                      } ${isUnavailable ? 'text-[#B8B4AA]/70 italic' : 'text-[#F4F3EF] font-medium'}`}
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
