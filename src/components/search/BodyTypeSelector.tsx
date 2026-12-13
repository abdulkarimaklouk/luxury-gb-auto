import { LayoutGrid } from 'lucide-react';
import { BODY_TYPES_META } from '../../data/bodyTypes';
import type { BodyType } from '../../types/vehicle';

interface BodyTypeSelectorProps {
  selected: BodyType | '';
  counts: Record<BodyType, number>;
  totalAvailable: number;
  onSelect: (bodyType: BodyType | '') => void;
}

export function BodyTypeSelector({
  selected,
  counts,
  totalAvailable,
  onSelect,
}: BodyTypeSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-[#0A0A0A]">
          البحث بنمط الهيكل <span className="text-[#71717A] font-normal">(اختر الفئة)</span>
        </h3>
        <button
          type="button"
          onClick={() => onSelect('')}
          aria-pressed={selected === ''}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            selected === ''
              ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] font-semibold'
              : 'bg-white text-[#52525B] border-[#D4D4D0] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">الكل ({totalAvailable})</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {BODY_TYPES_META.map((item) => {
          const count = counts[item.type] ?? 0;
          const isSelected = selected === item.type;

          return (
            <button
              key={item.type}
              type="button"
              onClick={() => onSelect(isSelected ? '' : item.type)}
              aria-pressed={isSelected}
              className={`group text-start rounded-xl border overflow-hidden transition-all duration-200 cursor-pointer flex flex-col justify-between bg-white ${
                isSelected
                  ? 'border-[#0A0A0A] ring-2 ring-[#C5A059] shadow-md'
                  : 'border-[#E4E4E1] hover:border-[#0A0A0A]/45'
              }`}
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#111113] relative">
                <img
                  src={item.imageSrc}
                  alt={item.labelAr}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <span
                  className={`absolute top-2 left-2 rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isSelected
                      ? 'bg-[#0A0A0A] text-[#D9B872] border border-[#C5A059]/60'
                      : 'bg-white/95 text-[#0A0A0A] border border-black/10'
                  }`}
                >
                  {count}
                </span>
              </div>

              <div className="p-3">
                <span className="block text-sm font-bold text-[#0A0A0A] leading-tight">
                  {item.labelEn}
                </span>
                <span className="block text-xs text-[#71717A] mt-0.5">{item.labelAr}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
