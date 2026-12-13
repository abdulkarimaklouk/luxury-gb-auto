import { DEALERSHIP_CONFIG } from '../../config/dealership';

interface BrandLogoProps {
  variant?: 'gold' | 'white' | 'black';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-16 w-16',
};

const LOGO_PATHS = {
  gold: '/images/brand/gb-logo-gold.png',
  white: '/images/brand/gb-logo-white.png',
  black: '/images/brand/gb-logo-black.png',
};

export function BrandLogo({
  variant = 'gold',
  size = 'md',
  showText = true,
  className = '',
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <img
        src={LOGO_PATHS[variant]}
        alt="شعار Luxury GB Auto الأصلي"
        onError={(e) => {
          const target = e.currentTarget;
          if (!target.dataset.fallbackApplied) {
            target.dataset.fallbackApplied = 'true';
            target.src = '/images/brand/gb-logo-original.jpg';
          }
        }}
        className={`${SIZE_CLASSES[size]} object-contain shrink-0`}
      />
      {showText && (
        <span className="flex flex-col leading-tight">
          <span
            className="font-semibold tracking-[0.14em] text-sm sm:text-base uppercase text-[#F4F3EF]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {DEALERSHIP_CONFIG.brandName}
          </span>
          <span className="text-[11px] tracking-wide text-[#D4BD82]/90">
            الإسماعيلية • مدينة نصر
          </span>
        </span>
      )}
    </span>
  );
}
