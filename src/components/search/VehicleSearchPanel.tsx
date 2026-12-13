import { useState } from 'react';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import type { ActiveFilterChip } from '../../hooks/useVehicleFilters';
import type { BodyType, VehicleCondition } from '../../types/vehicle';
import { formatPriceNumber } from '../../utils/formatters';
import type { SortOption, VehicleFilterState } from '../../utils/vehicleFilters';
import { SelectField, TextField } from '../ui/FormControls';
import { BodyTypeSelector } from './BodyTypeSelector';

interface VehicleSearchPanelProps {
  mode: VehicleCondition;
  filters: VehicleFilterState;
  options: {
    brands: string[];
    models: string[];
    years: number[];
  };
  priceError: string | null;
  totalCatalogCount: number;
  filteredCount: number;
  bodyTypeCounts: Record<BodyType, number>;
  activeFilterChips: ActiveFilterChip[];
  onUpdateFilter: <K extends keyof VehicleFilterState>(
    key: K,
    value: VehicleFilterState[K]
  ) => void;
  onClearAll: () => void;
}

export function VehicleSearchPanel({
  mode,
  filters,
  options,
  priceError,
  totalCatalogCount,
  filteredCount,
  bodyTypeCounts,
  activeFilterChips,
  onUpdateFilter,
  onClearAll,
}: VehicleSearchPanelProps) {
  const [mobileExpanded, setMobileExpanded] = useState(true);

  const totalAcrossBodyTypes = Object.values(bodyTypeCounts).reduce((a, b) => a + b, 0);

  const minPreview =
    filters.minPrice && !Number.isNaN(Number(filters.minPrice))
      ? `${formatPriceNumber(Number(filters.minPrice))} ج.م`
      : undefined;
  const maxPreview =
    filters.maxPrice && !Number.isNaN(Number(filters.maxPrice))
      ? `${formatPriceNumber(Number(filters.maxPrice))} ج.م`
      : undefined;

  return (
    <search aria-label="البحث وتصفية السيارات" className="space-y-6">
      <div className="rounded-xl border border-[#E4E4E1] bg-white p-5 sm:p-7 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFED] pb-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0A0A0A]">
                نظام البحث والتصفية الذكي
              </h2>
              <p className="text-xs text-[#71717A]">
                ابحث بالمواصفات الأساسية أو السعر بالجنيه المصري أو نمط الهيكل — جميع الفلاتر
                تعمل معاً.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="sm:hidden inline-flex items-center gap-1.5 rounded-lg border border-[#D4D4D0] px-3 py-2 text-xs text-[#0A0A0A]"
          >
            <span>{mobileExpanded ? 'إخفاء الفلاتر' : 'إظهار الفلاتر'}</span>
          </button>
        </div>

        <div className={`${mobileExpanded ? 'block' : 'hidden sm:block'} space-y-6`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <SelectField
              label="الماركة"
              name="brand"
              value={filters.brand}
              onChange={(e) => onUpdateFilter('brand', e.target.value)}
            >
              <option value="">جميع الماركات</option>
              {options.brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </SelectField>

            <SelectField
              label="الموديل"
              name="model"
              value={filters.model}
              onChange={(e) => onUpdateFilter('model', e.target.value)}
            >
              <option value="">جميع الموديلات</option>
              {options.models.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </SelectField>

            <SelectField
              label="سنة الصنع"
              name="year"
              value={filters.year}
              onChange={(e) => onUpdateFilter('year', e.target.value)}
            >
              <option value="">كل السنوات</option>
              {options.years.map((year) => (
                <option key={year} value={String(year)}>
                  {year}
                </option>
              ))}
            </SelectField>

            <TextField
              label="الحد الأدنى للسعر (ج.م)"
              name="minPrice"
              type="text"
              inputMode="numeric"
              placeholder="مثال: 500000"
              value={filters.minPrice}
              hint={minPreview}
              error={priceError ?? undefined}
              onChange={(e) => onUpdateFilter('minPrice', e.target.value)}
            />

            <TextField
              label="الحد الأقصى للسعر (ج.م)"
              name="maxPrice"
              type="text"
              inputMode="numeric"
              placeholder="مثال: 2000000"
              value={filters.maxPrice}
              hint={maxPreview}
              onChange={(e) => onUpdateFilter('maxPrice', e.target.value)}
            />

            {mode === 'used' ? (
              <SelectField
                label="أقصى عداد (كم)"
                name="maxMileage"
                value={filters.maxMileage}
                onChange={(e) => onUpdateFilter('maxMileage', e.target.value)}
              >
                <option value="">أي عداد</option>
                <option value="30000">حتى 30,000 كم</option>
                <option value="60000">حتى 60,000 كم</option>
                <option value="120000">حتى 120,000 كم</option>
                <option value="180000">حتى 180,000 كم</option>
              </SelectField>
            ) : (
              <SelectField
                label="ترتيب النتائج"
                name="sortBy"
                value={filters.sortBy}
                onChange={(e) => onUpdateFilter('sortBy', e.target.value as SortOption)}
              >
                <option value="featured">الأبرز أولاً</option>
                <option value="newest">الأحدث موديلاً</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
              </SelectField>
            )}
          </div>

          <BodyTypeSelector
            selected={filters.bodyType}
            counts={bodyTypeCounts}
            totalAvailable={totalAcrossBodyTypes}
            onSelect={(bodyType) => onUpdateFilter('bodyType', bodyType)}
          />
        </div>

        <div className="pt-4 border-t border-[#EFEFED] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <p
              aria-live="polite"
              className="text-sm font-medium text-[#0A0A0A] bg-[#F7F7F5] border border-[#E4E4E1] rounded-lg px-3.5 py-2 tabular-nums"
            >
              عرض <strong className="text-[#0A0A0A]">{filteredCount}</strong> من أصل{' '}
              <strong>{totalCatalogCount}</strong> سيارة
            </p>

            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => onUpdateFilter(chip.key, '')}
                aria-label={`إزالة فلتر ${chip.label}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A0A0A] border border-[#0A0A0A] px-3 py-1.5 text-xs font-medium text-white hover:border-[#C5A059] cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
              </button>
            ))}

            {activeFilterChips.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D4D0] bg-white px-3 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#0A0A0A] hover:border-[#0A0A0A] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مسح جميع الفلاتر</span>
              </button>
            )}
          </div>

          {mode === 'used' && (
            <div className="w-full sm:w-64">
              <SelectField
                label="ترتيب النتائج"
                name="sortByUsed"
                value={filters.sortBy}
                onChange={(e) => onUpdateFilter('sortBy', e.target.value as SortOption)}
              >
                <option value="featured">الأبرز أولاً</option>
                <option value="newest">الأحدث موديلاً</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
                <option value="mileage-asc">الأقل كيلومترات</option>
              </SelectField>
            </div>
          )}
        </div>
      </div>
    </search>
  );
}
