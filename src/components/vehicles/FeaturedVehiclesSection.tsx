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
    <section className="py-12 border-t border-white/10">
      <div className="space-y-8">
        <SectionHeading eyebrow="إصدارات بارزة" title={title} subtitle={subtitle} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {vehicles.slice(0, 2).map((vehicle) => (
            <article
              key={vehicle.id}
              className="group relative rounded-3xl overflow-hidden border border-[#D4BD82]/25 bg-[#15151A] min-h-[320px] flex flex-col justify-end"
            >
              <img
                src={vehicle.images[0]?.src}
                alt={vehicle.images[0]?.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B0E] via-[#0B0B0E]/65 to-transparent"
                aria-hidden="true"
              />
              <div className="relative p-6 sm:p-8 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#D4BD82] px-3 py-1 text-xs font-semibold text-[#111111]">
                    {vehicle.isRealDealershipShowcase ? 'موثقة من المعرض' : 'سيارة مميزة'}
                  </span>
                  <span className="rounded-full bg-black/65 border border-white/15 px-3 py-1 text-xs text-[#F4F3EF]">
                    {vehicle.bodyType} • {vehicle.year}
                  </span>
                  {vehicle.condition === 'used' && typeof vehicle.mileageKm === 'number' && (
                    <span className="rounded-full bg-black/65 border border-white/15 px-3 py-1 text-xs text-[#D4BD82]">
                      {formatMileage(vehicle.mileageKm)}
                    </span>
                  )}
                </div>

                <h3 className="text-2xl font-bold text-[#F4F3EF]">
                  {vehicle.brand} {vehicle.model}
                </h3>
                <p className="text-sm text-[#B8B4AA]">
                  {vehicle.trim}
                  {vehicle.conditionSummaryAr ? ` — ${vehicle.conditionSummaryAr}` : ''}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-lg font-bold text-[#D4BD82]">
                    {formatPriceEGP(vehicle.priceEGP)}
                  </span>
                  <Button to={`/vehicles/${vehicle.id}`} variant="primary">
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
