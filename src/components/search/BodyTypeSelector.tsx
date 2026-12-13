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
        <h3 className="text-sm font-semibold text-[#F4F3EF]">
          البحث بنمط الهيكل <span className="text-[#B8B4AA] font-normal">(اختر الفئة)</span>
        </h3>
        <button
          type="button"
          onClick={() => onSelect('')}
          aria-pressed={selected === ''}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            selected === ''
              ? 'bg-[#D4BD82] text-[#111111] border-[#D4BD82] font-semibold'
              : 'bg-[#141418] text-[#B8B4AA] border-white/15 hover:border-[#D4BD82]/40 hover:text-[#F4F3EF]'
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
          <span>الكل ({totalAvailable})</span>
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
              className={`group text-start rounded-2xl border overflow-hidden transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-[#D4BD82] bg-[#1F1E24] ring-1 ring-[#D4BD82]/60 shadow-[0_8px_24px_rgba(212,189,130,0.16)]'
                  : 'border-white/10 bg-[#141419] hover:border-[#D4BD82]/45'
              }`}
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#0E0E11] relative">
                <img
                  src={item.imageSrc}
                  alt={item.labelAr}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#141419]/80 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <span
                  className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isSelected
                      ? 'bg-[#D4BD82] text-[#111111]'
                      : 'bg-black/75 text-[#D4BD82] border border-[#D4BD82]/30'
                  }`}
                >
                  {count}
                </span>
              </div>

              <div className="p-3">
                <span className="block text-sm font-bold text-[#F4F3EF] leading-tight">
                  {item.labelEn}
                </span>
                <span className="block text-xs text-[#B8B4AA] mt-0.5">{item.labelAr}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
