import { DEALERSHIP_CONFIG } from '../../config/dealership';

interface BrandLogoProps {
  theme?: 'on-dark' | 'on-light';
  /** @deprecated Kept for compatibility; logo uses the official B&W Instagram emblem */
  variant?: 'gold' | 'white' | 'black';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-20 w-20',
};

export function BrandLogo({
  theme = 'on-dark',
  size = 'md',
  showText = true,
  className = '',
}: BrandLogoProps) {
  const isLightSurface = theme === 'on-light';

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <span
        className={`${SIZE_CLASSES[size]} rounded-full bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden ${
          isLightSurface
            ? 'border border-black/15 shadow-xs'
            : 'ring-1 ring-white/25 shadow-sm'
        }`}
      >
        <img
          src="/images/brand/gb-logo-original.jpg"
          alt="شعار Luxury GB Auto الرسمي"
          className="h-full w-full object-contain rounded-full"
        />
      </span>
      {showText && (
        <span className="flex flex-col leading-tight">
          <span
            className={`font-semibold tracking-[0.14em] text-sm sm:text-base uppercase ${
              isLightSurface ? 'text-[#0A0A0A]' : 'text-white'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {DEALERSHIP_CONFIG.brandName}
          </span>
          <span
            className={`text-[11px] tracking-wide flex items-center gap-1.5 ${
              isLightSurface ? 'text-[#52525B]' : 'text-[#A1A1AA]'
            }`}
          >
            <span>الإسماعيلية</span>
            <span className="h-1 w-1 rounded-full bg-[#C5A059]" aria-hidden="true" />
            <span>مدينة نصر</span>
          </span>
        </span>
      )}
    </span>
  );
}
