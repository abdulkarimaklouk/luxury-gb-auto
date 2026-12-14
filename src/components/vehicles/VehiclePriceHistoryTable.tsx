import { useId } from 'react';
import { Calendar, TrendingDown, TrendingUp } from 'lucide-react';
import type { VehicleRecord } from '../../types/vehicle';
import { formatNumberAr, formatPriceEGP } from '../../utils/formatters';

interface VehiclePriceHistoryTableProps {
  vehicle: VehicleRecord;
}

export function VehiclePriceHistoryTable({ vehicle }: VehiclePriceHistoryTableProps) {
  const captionId = useId();
  const records = vehicle.priceHistory ?? [];

  if (records.length === 0) return null;

  return (
    <section className="space-y-4">
      <div>
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9A7835] uppercase">
          <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
          <span>حركة التسعير التوضيحية</span>
        </span>
        <h2 className="text-2xl font-bold text-[#0A0A0A] mt-1">
          أحدث التغيرات في أسعار {vehicle.brandAr} {vehicle.modelAr}
        </h2>
        <p className="text-xs sm:text-sm text-[#52525B] mt-1">
          سجل استرشادي لتغيرات أسعار الفئات الرسمية صعوداً وهبوطاً لمساعدتك على متابعة حركة السعر.
        </p>
      </div>

      <div tabIndex={0} role="region" aria-labelledby={captionId} className="table-wrapper">
        <table className="pricing-data-table">
          <caption id={captionId} className="visually-hidden">
            أحدث التغيرات في أسعار {vehicle.brandAr} {vehicle.modelAr}
          </caption>
          <thead>
            <tr className="border-b border-[#E4E4E1] text-xs font-bold text-[#52525B]">
              <th scope="col" className="py-3.5 px-5 text-right">
                الأصناف
              </th>
              <th scope="col" className="py-3.5 px-4 text-right">
                السعر القديم
              </th>
              <th scope="col" className="py-3.5 px-4 text-right">
                السعر الجديد
              </th>
              <th scope="col" className="py-3.5 px-5 text-right">
                التغير في السعر الرسمي
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFED]">
            {records.map((item) => {
              const isIncrease = item.changeAmountEGP > 0;
              const absDelta = Math.abs(item.changeAmountEGP);
              const formattedDelta = `${isIncrease ? '+' : '-'}${formatNumberAr(absDelta)} جنيه`;

              return (
                <tr key={item.id} className="hover:bg-[#FAFAFA] transition-colors">
                  <td data-label="الصنف" className="py-4 px-5 text-sm font-semibold text-[#0A0A0A]">
                    {item.variantNameAr}
                  </td>

                  <td
                    data-label="السعر القديم"
                    className="py-4 px-4 text-sm text-[#52525B] tabular-nums whitespace-nowrap"
                  >
                    {formatPriceEGP(item.previousPriceEGP)}
                  </td>

                  <td
                    data-label="السعر الجديد"
                    className="py-4 px-4 text-sm font-bold text-[#0A0A0A] tabular-nums whitespace-nowrap"
                  >
                    {formatPriceEGP(item.newPriceEGP)}
                  </td>

                  <td data-label="التغير في السعر" className="py-3.5 px-5">
                    <div className="inline-flex flex-col items-start gap-1">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold tabular-nums ${
                          isIncrease
                            ? 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                            : 'bg-[#ECFDF5] text-[#0F5132] border border-[#A7F3D0]'
                        }`}
                      >
                        {isIncrease ? (
                          <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span dir="ltr">{formattedDelta}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#71717A] tabular-nums">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        <span dir="ltr">{item.dateIso}</span>
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
