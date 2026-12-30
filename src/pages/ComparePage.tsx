import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  Check,
  Plus,
  Scale,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/StateViews';
import { WhatsAppButton } from '../components/ui/WhatsAppButton';
import { useCompare } from '../context/CompareContext';
import { fetchVehiclesFromApi, getAllVehicles } from '../services/vehicleService';
import type { VehicleRecord } from '../types/vehicle';
import {
  buildComparisonRows,
  getBestCompareHighlights,
  getEffectiveVehiclePrice,
  MAX_COMPARE_VEHICLES,
  parseCompareIdsParam,
} from '../utils/compareUtils';
import { formatPriceEGP } from '../utils/formatters';
import { getVehicleQuickInstallmentSummary } from '../utils/installmentCalculator';
import { buildVehicleWhatsAppUrl } from '../utils/whatsapp';

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { compareIds, addCompare, removeCompare, replaceCompareIds, clearCompare } = useCompare();

  const [catalog, setCatalog] = useState<VehicleRecord[]>(() => getAllVehicles());
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [pickerValue, setPickerValue] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const initializedFromUrl = useRef(false);

  const addSelectId = useId();
  const diffToggleId = useId();

  useEffect(() => {
    let active = true;
    fetchVehiclesFromApi().then((items) => {
      if (active && items.length > 0) setCatalog(items);
    });
    return () => {
      active = false;
    };
  }, []);

  // Hydrate CompareContext once from ?ids=... if user opened a shared comparison link
  useEffect(() => {
    if (initializedFromUrl.current) return;
    initializedFromUrl.current = true;
    const urlIds = parseCompareIdsParam(searchParams.get('ids'));
    if (urlIds.length > 0) {
      replaceCompareIds(urlIds);
    }
  }, [searchParams, replaceCompareIds]);

  // Keep shareable ?ids=... query param in sync with selected vehicles
  useEffect(() => {
    if (!initializedFromUrl.current) return;
    const nextParam = compareIds.join(',');
    const currentParam = searchParams.get('ids') ?? '';
    if (nextParam === currentParam) return;

    const next = new URLSearchParams(searchParams);
    if (nextParam) {
      next.set('ids', nextParam);
    } else {
      next.delete('ids');
    }
    setSearchParams(next, { replace: true });
  }, [compareIds, searchParams, setSearchParams]);

  const selectedVehicles = useMemo(
    () =>
      compareIds
        .map((id) => catalog.find((v) => v.id === id || v.slug === id))
        .filter((v): v is VehicleRecord => Boolean(v)),
    [compareIds, catalog]
  );

  const availableToAdd = useMemo(
    () => catalog.filter((v) => !compareIds.includes(v.id)),
    [catalog, compareIds]
  );

  const newChoices = useMemo(
    () => availableToAdd.filter((v) => v.condition === 'new'),
    [availableToAdd]
  );
  const usedChoices = useMemo(
    () => availableToAdd.filter((v) => v.condition === 'used'),
    [availableToAdd]
  );

  const highlights = useMemo(
    () => getBestCompareHighlights(selectedVehicles),
    [selectedVehicles]
  );

  const rows = useMemo(
    () => buildComparisonRows(selectedVehicles, onlyDifferences),
    [selectedVehicles, onlyDifferences]
  );

  const handleAddFromPicker = (vehicleId: string) => {
    if (!vehicleId) return;
    addCompare(vehicleId);
    setPickerValue('');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyFeedback('تم نسخ رابط المقارنة بنجاح.');
    } catch {
      setCopyFeedback('انسخ الرابط من شريط العنوان لمشاركة المقارنة.');
    }
    window.setTimeout(() => setCopyFeedback(null), 3000);
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0A0A0A]">
      {/* Jet-Black Editorial Header */}
      <section className="border-b border-white/10 bg-[#080808] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-5">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
            <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
            <span>مقارنة السيارات — Luxury GB Auto</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
                قارن السيارات جنباً إلى جنب
              </h1>
              <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
                قارن حتى {MAX_COMPARE_VEHICLES} سيارات في السعر، المقدم، القسط الشهري، المواصفات
                الفنية، والضمان لاتخاذ قرارك بثقة كاملة.
              </p>
            </div>

            {selectedVehicles.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="inline-flex items-center gap-2 min-h-[44px] rounded-lg border border-[#C5A059]/60 bg-[#C5A059]/15 px-4 py-2 text-xs sm:text-sm font-semibold text-[#D9B872] hover:bg-[#C5A059] hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  {copyFeedback ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>نسخ رابط المقارنة</span>
                </button>
                <button
                  type="button"
                  onClick={clearCompare}
                  className="inline-flex items-center gap-2 min-h-[44px] rounded-lg border border-white/20 px-4 py-2 text-xs sm:text-sm font-medium text-white/85 hover:text-white hover:border-white/50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>مسح الكل</span>
                </button>
              </div>
            )}
          </div>

          {copyFeedback && (
            <div
              role="status"
              className="rounded-lg border border-[#A7F3D0]/40 bg-[#0F5132]/40 px-4 py-2.5 text-xs font-medium text-[#A7F3D0] w-fit"
            >
              {copyFeedback}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {selectedVehicles.length === 0 ? (
          <div className="space-y-8">
            <EmptyState
              title="لم تختر سيارات للمقارنة بعد"
              description="أضف حتى 3 سيارات من القائمة أدناه أو اضغط على أيقونة المقارنة على أي بطاقة سيارة لتظهر هنا."
              actionLabel="تصفح السيارات الجديدة"
              actionTo="/new-cars"
            />

            {availableToAdd.length > 0 && (
              <div className="rounded-xl border border-[#E4E4E1] bg-white p-6 space-y-4 max-w-xl mx-auto">
                <label htmlFor={addSelectId} className="block text-sm font-bold text-[#0A0A0A]">
                  ابدأ باختيار أول سيارة للمقارنة
                </label>
                <select
                  id={addSelectId}
                  value={pickerValue}
                  onChange={(e) => handleAddFromPicker(e.target.value)}
                  className="w-full min-h-[48px] rounded-lg border border-[#D4D4D0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0A0A0A] cursor-pointer"
                >
                  <option value="">اختر سيارة من المعرض...</option>
                  {newChoices.length > 0 && (
                    <optgroup label="السيارات الجديدة (زيرو)">
                      {newChoices.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.brand} {v.model} {v.year} — {formatPriceEGP(getEffectiveVehiclePrice(v))}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {usedChoices.length > 0 && (
                    <optgroup label="السيارات المستعملة">
                      {usedChoices.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.brand} {v.model} {v.year} — {formatPriceEGP(getEffectiveVehiclePrice(v))}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Top Summary Cards Grid */}
            <section aria-label="السيارات قيد المقارنة" className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {selectedVehicles.map((vehicle) => {
                const price = getEffectiveVehiclePrice(vehicle);
                const installment = getVehicleQuickInstallmentSummary(vehicle);
                const isLowestPrice = highlights.lowestPriceId === vehicle.id;
                const isLowestMonthly = highlights.lowestMonthlyId === vehicle.id;

                return (
                  <article
                    key={vehicle.id}
                    className="relative rounded-xl border border-[#E4E4E1] bg-white overflow-hidden shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/10] bg-[#111113]">
                        <Link to={`/vehicles/${vehicle.id}`} className="block h-full w-full">
                          <img
                            src={vehicle.images[0]?.src}
                            alt={vehicle.images[0]?.alt ?? `${vehicle.brand} ${vehicle.model}`}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeCompare(vehicle.id)}
                          aria-label={`إزالة ${vehicle.brand} ${vehicle.model} من المقارنة`}
                          className="absolute top-3 left-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/75 border border-white/20 text-white hover:border-[#C5A059] hover:text-[#C5A059] cursor-pointer"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <div className="absolute top-3 right-3 flex flex-wrap gap-1.5">
                          <span className="rounded-md bg-[#0A0A0A]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                            {vehicle.condition === 'new' ? 'زيرو' : 'مستعملة'} • {vehicle.year}
                          </span>
                          {isLowestPrice && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#0F5132] px-2.5 py-1 text-[11px] font-bold text-white">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              <span>أقل سعر</span>
                            </span>
                          )}
                          {isLowestMonthly && !isLowestPrice && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#C5A059] px-2.5 py-1 text-[11px] font-bold text-[#0A0A0A]">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              <span>أقل قسط</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <div>
                          <p className="text-xs font-semibold text-[#9A7835] uppercase">
                            {vehicle.brand}
                          </p>
                          <h2 className="text-lg font-bold text-[#0A0A0A] mt-0.5">
                            <Link
                              to={`/vehicles/${vehicle.id}`}
                              className="hover:text-[#9A7835] transition-colors"
                            >
                              {vehicle.brand} {vehicle.model}
                            </Link>
                          </h2>
                          {vehicle.trim && (
                            <p className="text-xs text-[#71717A] mt-0.5">{vehicle.trim}</p>
                          )}
                        </div>

                        <div className="rounded-lg border border-[#EFEFED] bg-[#FAF9F6] p-3 space-y-1">
                          <p className="text-lg font-bold text-[#0A0A0A] tabular-nums">
                            {price ? formatPriceEGP(price) : 'السعر عند الاستفسار'}
                          </p>
                          <p className="text-xs text-[#9A7835] font-semibold tabular-nums">
                            قسط شهري من {formatPriceEGP(installment.lowestMonthlyEGP)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 space-y-2">
                      <Button
                        to={`/booking/inspection/${vehicle.id}`}
                        variant="primary"
                        size="md"
                        className="w-full"
                      >
                        <CalendarCheck className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                        <span>حجز معاينة</span>
                      </Button>
                      <div className="grid grid-cols-2 gap-2">
                        <WhatsAppButton
                          href={buildVehicleWhatsAppUrl(vehicle)}
                          label="واتساب"
                          size="md"
                          className="w-full !px-3"
                        />
                        <Button
                          to={`/vehicles/${vehicle.id}`}
                          variant="secondary"
                          size="md"
                          className="w-full !px-3"
                        >
                          <span>التفاصيل</span>
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Add Another Vehicle Slot */}
              {selectedVehicles.length < MAX_COMPARE_VEHICLES && availableToAdd.length > 0 && (
                <div className="rounded-xl border-2 border-dashed border-[#D4D4D0] bg-white/75 p-6 flex flex-col items-center justify-center text-center gap-4 min-h-[260px]">
                  <div className="h-12 w-12 rounded-full bg-[#FAF6EC] border border-[#C5A059]/50 flex items-center justify-center text-[#9A7835]">
                    <Plus className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-[#0A0A0A]">إضافة سيارة للمقارنة</h2>
                    <p className="text-xs text-[#71717A]">
                      يمكنك إضافة حتى {MAX_COMPARE_VEHICLES - selectedVehicles.length} سيارة أخرى
                    </p>
                  </div>
                  <div className="w-full">
                    <label htmlFor={addSelectId} className="visually-hidden">
                      اختر سيارة لإضافتها للمقارنة
                    </label>
                    <select
                      id={addSelectId}
                      value={pickerValue}
                      onChange={(e) => handleAddFromPicker(e.target.value)}
                      className="w-full min-h-[46px] rounded-lg border border-[#D4D4D0] bg-white px-3 py-2 text-xs sm:text-sm text-[#0A0A0A] cursor-pointer"
                    >
                      <option value="">اختر سيارة من القائمة...</option>
                      {newChoices.length > 0 && (
                        <optgroup label="السيارات الجديدة (زيرو)">
                          {newChoices.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.brand} {v.model} {v.year}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {usedChoices.length > 0 && (
                        <optgroup label="السيارات المستعملة">
                          {usedChoices.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.brand} {v.model} {v.year}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>
                </div>
              )}
            </section>

            {/* Filter Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E4E1] bg-white px-5 py-4">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#C5A059]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0A0A0A]">
                  جدول المقارنة التفصيلي ({rows.length} بند)
                </h2>
              </div>

              {selectedVehicles.length >= 2 && (
                <label
                  htmlFor={diffToggleId}
                  className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#0A0A0A] cursor-pointer select-none"
                >
                  <input
                    id={diffToggleId}
                    type="checkbox"
                    checked={onlyDifferences}
                    onChange={(e) => setOnlyDifferences(e.target.checked)}
                    className="h-4 w-4 accent-[#0A0A0A] cursor-pointer"
                  />
                  <span>إظهار الاختلافات فقط</span>
                </label>
              )}
            </div>

            {/* Side-by-Side Comparison Table */}
            {rows.length === 0 ? (
              <div className="rounded-xl border border-[#E4E4E1] bg-white p-8 text-center text-sm text-[#52525B]">
                جميع المواصفات المعروضة متطابقة بين السيارات المختارة.
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-label="جدول مقارنة المواصفات والأسعار"
                className="table-wrapper"
              >
                <table className="w-full min-w-[600px] border-collapse text-sm text-right">
                  <thead>
                    <tr className="bg-[#0A0A0A] text-white">
                      <th
                        scope="col"
                        className="sticky right-0 z-20 bg-[#0A0A0A] py-4 px-5 text-xs font-bold text-[#C5A059] border-b border-white/15 w-48"
                      >
                        المواصفة / البند
                      </th>
                      {selectedVehicles.map((v) => (
                        <th
                          key={v.id}
                          scope="col"
                          className="py-4 px-5 text-xs sm:text-sm font-bold border-b border-white/15"
                        >
                          {v.brand} {v.model} {v.year}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEFED]">
                    {rows.map((row) => (
                      <tr
                        key={row.key}
                        className={
                          row.hasDifference && selectedVehicles.length >= 2
                            ? 'bg-[#FAF8F2]/60'
                            : 'bg-white'
                        }
                      >
                        <th
                          scope="row"
                          className="sticky right-0 z-10 bg-[#F7F7F5] py-3.5 px-5 text-xs sm:text-sm font-semibold text-[#52525B] border-l border-[#EFEFED]"
                        >
                          {row.label}
                        </th>
                        {row.values.map((val, colIdx) => {
                          const isBest = row.bestIndex === colIdx;
                          return (
                            <td
                              key={`${row.key}-${colIdx}`}
                              className={`py-3.5 px-5 text-xs sm:text-sm tabular-nums ${
                                isBest
                                  ? 'font-bold text-[#0F5132] bg-[#ECFDF5]/70'
                                  : 'text-[#0A0A0A] font-medium'
                              }`}
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span>{val}</span>
                                {isBest && (
                                  <span className="rounded bg-[#0F5132] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                    الأفضل
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
