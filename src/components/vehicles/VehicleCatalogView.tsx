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
  } = useVehicleFilters(vehicles, mode);

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      {/* Jet-Black Editorial Listing Banner */}
      <section className="border-b border-white/10 bg-[#080808] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-5">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
            <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="max-w-3xl space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">{title}</h1>
              <p className="text-base text-[#A1A1AA] leading-relaxed">{subtitle}</p>
            </div>
            <div className="rounded-lg border border-white/20 bg-white/5 px-5 py-3 text-sm shrink-0">
              <span className="text-[#A1A1AA]">المتاح في القائمة: </span>
              <strong className="text-white tabular-nums">{vehicles.length} سيارة</strong>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-3 text-xs text-[#D4D4D8]">
            <Info className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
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
