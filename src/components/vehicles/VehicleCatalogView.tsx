import { Info } from 'lucide-react';
import { useVehicleFilters } from '../../hooks/useVehicleFilters';
import type { VehicleCondition, VehicleRecord } from '../../types/vehicle';
import { VehicleSearchPanel } from '../search/VehicleSearchPanel';
import { EmptyState } from '../ui/StateViews';
import { BestSellingSection } from './BestSellingSection';
import { FeaturedVehiclesSection } from './FeaturedVehiclesSection';
import { VehicleCard } from './VehicleCard';

interface VehicleCatalogViewProps {
  mode: VehicleCondition;
  vehicles: VehicleRecord[];
  featuredVehicles: VehicleRecord[];
  bestSellingVehicles: VehicleRecord[];
  eyebrow: string;
  title: string;
  subtitle: string;
  disclaimerText: string;
}

export function VehicleCatalogView({
  mode,
  vehicles,
  featuredVehicles,
  bestSellingVehicles,
  eyebrow,
  title,
  subtitle,
  disclaimerText,
}: VehicleCatalogViewProps) {
  const {
    filters,
    options,
    priceError,
    filteredVehicles,
    bodyTypeCounts,
    activeFilterChips,
    updateFilter,
    clearAllFilters,
  } = useVehicleFilters(vehicles);

  return (
    <div className="bg-[#0E0E10] text-[#F4F3EF]">
      {/* Editorial Listing Header */}
      <section className="border-b border-[#D4BD82]/15 bg-[radial-gradient(circle_at_top_left,rgba(212,189,130,0.10),transparent_48%),linear-gradient(180deg,#0E0E10_0%,#141418_100%)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D4BD82] uppercase">
            <span className="h-[1px] w-7 bg-[#D4BD82]" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="max-w-3xl space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4F3EF]">
                {title}
              </h1>
              <p className="text-base text-[#B8B4AA] leading-relaxed">{subtitle}</p>
            </div>
            <div className="rounded-2xl border border-[#D4BD82]/25 bg-[#15151A] px-5 py-3 text-sm shrink-0">
              <span className="text-[#B8B4AA]">المتاح في القائمة: </span>
              <strong className="text-[#D4BD82]">{vehicles.length} سيارة</strong>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#16161C]/80 px-4 py-3 text-xs text-[#B8B4AA]">
            <Info className="h-4 w-4 text-[#D4BD82] shrink-0 mt-0.5" aria-hidden="true" />
            <p>{disclaimerText}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Unified Search & Filtering */}
        <VehicleSearchPanel
          mode={mode}
          filters={filters}
          options={options}
          priceError={priceError}
          totalCatalogCount={vehicles.length}
          filteredCount={filteredVehicles.length}
          bodyTypeCounts={bodyTypeCounts}
          activeFilterChips={activeFilterChips}
          onUpdateFilter={updateFilter}
          onClearAll={clearAllFilters}
        />

        {/* Listings Grid */}
        <section aria-label="نتائج السيارات">
          {filteredVehicles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVehicles.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="لا توجد سيارات تطابق معايير البحث الحالية"
              description="جرب توسيع نطاق السعر أو إزالة أحد الفلاتر لاستكشاف المزيد من السيارات المتاحة في المعرض."
              actionLabel="مسح جميع الفلاتر"
              onAction={clearAllFilters}
            />
          )}
        </section>

        {/* Featured Vehicles */}
        <FeaturedVehiclesSection
          vehicles={featuredVehicles}
          title={mode === 'new' ? 'سيارات جديدة مميزة' : 'سيارات مستعملة مميزة'}
        />

        {/* Best-Selling Vehicles */}
        <BestSellingSection
          vehicles={bestSellingVehicles}
          title={mode === 'new' ? 'الأكثر طلباً — السيارات الجديدة' : 'الأكثر طلباً — السيارات المستعملة'}
        />
      </div>
    </div>
  );
}
