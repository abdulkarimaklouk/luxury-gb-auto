import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { VehicleRecord } from '../../types/vehicle';
import { formatMileage, formatPriceEGP } from '../../utils/formatters';
import { SectionHeading } from '../ui/SectionHeading';

interface BestSellingSectionProps {
  vehicles: VehicleRecord[];
  title?: string;
  subtitle?: string;
}

export function BestSellingSection({
  vehicles,
  title = 'السيارات الأكثر طلباً',
  subtitle = 'نماذج عرض مختارة توضح أكثر الفئات إقبالاً — بيانات توضيحية قابلة للربط بالمبيعات الفعلية.',
}: BestSellingSectionProps) {
  if (vehicles.length === 0) return null;

  return (
    <section className="py-12 border-t border-[#E4E4E1]">
      <div className="space-y-8">
        <SectionHeading
          eyebrow="اختيارات العرض التوضيحي"
          title={title}
          subtitle={subtitle}
          tone="light"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {vehicles.map((vehicle, index) => (
            <Link
              key={vehicle.id}
              to={`/vehicles/${vehicle.id}`}
              className="group rounded-xl border border-[#E4E4E1] bg-white p-4 hover:border-[#0A0A0A]/45 hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className="font-semibold text-[#C5A059] tabular-nums"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    0{index + 1}
                  </span>
                  <span className="text-[#71717A] tabular-nums">
                    {vehicle.condition === 'used'
                      ? formatMileage(vehicle.mileageKm)
                      : `موديل ${vehicle.year}`}
                  </span>
                </div>

                <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#111113]">
                  <img
                    src={vehicle.images[0]?.src}
                    alt={vehicle.images[0]?.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0A0A0A] group-hover:text-[#9A7835] transition-colors">
                    {vehicle.brand} {vehicle.model}
                  </h3>
                  <p className="text-xs text-[#71717A] mt-0.5 truncate">
                    {vehicle.trim ?? `موديل ${vehicle.year}`}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EFEFED] flex items-center justify-between text-xs">
                <span className="font-bold text-[#0A0A0A] tabular-nums">
                  {formatPriceEGP(vehicle.priceEGP)}
                </span>
                <span className="inline-flex items-center gap-1 text-[#0A0A0A] font-semibold">
                  <span>عرض</span>
                  <ArrowLeft className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
