import { ArrowLeft } from 'lucide-react';
import type { VehicleRecord } from '../../types/vehicle';
import { formatMileage, formatPriceEGP } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { SectionHeading } from '../ui/SectionHeading';

interface FeaturedVehiclesSectionProps {
  vehicles: VehicleRecord[];
  title?: string;
  subtitle?: string;
}

export function FeaturedVehiclesSection({
  vehicles,
  title = 'السيارات المميزة',
  subtitle = 'طرازات مختارة بعناية تتميز بحضورها وتجهيزاتها المتكاملة.',
}: FeaturedVehiclesSectionProps) {
  if (vehicles.length === 0) return null;

  return (
    <section className="py-12 border-t border-[#E4E4E1]">
      <div className="space-y-8">
        <SectionHeading eyebrow="إصدارات بارزة" title={title} subtitle={subtitle} tone="light" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {vehicles.slice(0, 2).map((vehicle) => (
            <article
              key={vehicle.id}
              className="group relative rounded-xl overflow-hidden border border-black/15 bg-[#0A0A0A] min-h-[340px] flex flex-col justify-end shadow-md"
            >
              <img
                src={vehicle.images[0]?.src}
                alt={vehicle.images[0]?.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/60 to-black/10"
                aria-hidden="true"
              />
              <div className="relative p-6 sm:p-8 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0A0A0A]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C5A059]" aria-hidden="true" />
                    <span>{vehicle.isRealDealershipShowcase ? 'موثقة من المعرض' : 'سيارة مميزة'}</span>
                  </span>
                  <span className="rounded-md bg-black/75 border border-white/20 px-2.5 py-1 text-[11px] text-white">
                    {vehicle.bodyType} • {vehicle.year}
                  </span>
                  {vehicle.condition === 'used' && typeof vehicle.mileageKm === 'number' && (
                    <span className="rounded-md bg-black/75 border border-[#C5A059]/45 px-2.5 py-1 text-[11px] text-[#D9B872] tabular-nums">
                      {formatMileage(vehicle.mileageKm)}
                    </span>
                  )}
                </div>

                <h3 className="text-2xl font-bold text-white">
                  {vehicle.brand} {vehicle.model}
                </h3>
                <p className="text-sm text-[#D4D4D8]">
                  {vehicle.trim}
                  {vehicle.conditionSummaryAr ? ` — ${vehicle.conditionSummaryAr}` : ''}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-lg font-bold text-white tabular-nums">
                    {formatPriceEGP(vehicle.priceEGP)}
                  </span>
                  <Button to={`/vehicles/${vehicle.id}`} variant="primary-light">
                    <span>معاينة التفاصيل</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
