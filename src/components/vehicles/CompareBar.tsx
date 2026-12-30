import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Scale, Trash2, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCompare } from '../../context/CompareContext';
import { fetchVehiclesFromApi, getAllVehicles } from '../../services/vehicleService';
import type { VehicleRecord } from '../../types/vehicle';
import { buildCompareUrlPath } from '../../utils/compareUtils';

export function CompareBar() {
  const {
    compareIds,
    maxCompare,
    limitNotice,
    removeCompare,
    clearCompare,
    dismissLimitNotice,
  } = useCompare();
  const location = useLocation();
  const [catalog, setCatalog] = useState<VehicleRecord[]>(() => getAllVehicles());

  useEffect(() => {
    if (compareIds.length === 0) return;
    let active = true;
    fetchVehiclesFromApi().then((items) => {
      if (active && items.length > 0) setCatalog(items);
    });
    return () => {
      active = false;
    };
  }, [compareIds.length]);

  const selectedVehicles = useMemo(
    () =>
      compareIds
        .map((id) => catalog.find((v) => v.id === id || v.slug === id))
        .filter((v): v is VehicleRecord => Boolean(v)),
    [compareIds, catalog]
  );

  // Hide dock on /compare itself (except limit toast if ever triggered)
  if (location.pathname === '/compare') {
    return null;
  }

  if (compareIds.length === 0 && !limitNotice) {
    return null;
  }

  const compareHref = buildCompareUrlPath(compareIds);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none px-3 pb-3 sm:px-6 sm:pb-4">
      <div className="mx-auto max-w-5xl space-y-2">
        {limitNotice && (
          <div
            role="status"
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-[#C5A059] bg-[#0A0A0A] px-4 py-2.5 text-xs text-white shadow-xl"
          >
            <span>{limitNotice}</span>
            <button
              type="button"
              onClick={dismissLimitNotice}
              aria-label="إغلاق التنبيه"
              className="text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {compareIds.length > 0 && (
          <aside
            aria-label="شريط مقارنة السيارات"
            className="pointer-events-auto rounded-2xl border border-[#C5A059]/45 bg-[#080808]/95 backdrop-blur-md text-white shadow-[0_14px_40px_rgba(0,0,0,0.45)] p-3.5 sm:p-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
              {/* Selected vehicles thumbnails */}
              <div className="flex items-center gap-2.5 overflow-x-auto pb-0.5 md:pb-0">
                <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#C5A059] shrink-0 pl-2 border-l border-white/15">
                  <Scale className="h-4 w-4" aria-hidden="true" />
                  <span className="tabular-nums">
                    المقارنة ({selectedVehicles.length}/{maxCompare})
                  </span>
                </div>

                {selectedVehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] pr-2 pl-1.5 py-1.5 shrink-0 max-w-[200px]"
                  >
                    <img
                      src={vehicle.images[0]?.src}
                      alt={vehicle.images[0]?.alt ?? `${vehicle.brand} ${vehicle.model}`}
                      className="h-9 w-12 rounded object-cover bg-black shrink-0"
                    />
                    <span className="text-xs font-semibold text-white truncate">
                      {vehicle.brand} {vehicle.model}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCompare(vehicle.id)}
                      aria-label={`إزالة ${vehicle.brand} ${vehicle.model} من المقارنة`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#A1A1AA] hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}

                {Array.from({ length: Math.max(0, maxCompare - selectedVehicles.length) }).map(
                  (_, idx) => (
                    <div
                      key={`empty-${idx}`}
                      className="hidden lg:flex items-center justify-center rounded-lg border border-dashed border-white/20 px-3 py-2 text-[11px] text-[#A1A1AA] shrink-0"
                    >
                      + أضف سيارة
                    </div>
                  )
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-white/20 px-3 py-2 text-xs font-medium text-white/80 hover:text-white hover:border-white/50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>مسح</span>
                </button>

                <Link
                  to={compareHref}
                  className="inline-flex items-center gap-2 min-h-[40px] rounded-lg bg-[#C5A059] px-4 py-2 text-xs sm:text-sm font-bold text-[#0A0A0A] hover:bg-[#D9B872] transition-colors"
                >
                  <Scale className="h-4 w-4" aria-hidden="true" />
                  <span className="tabular-nums">
                    قارن الآن ({selectedVehicles.length})
                  </span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
