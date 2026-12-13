import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  align?: 'start' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'start',
  tone = 'light',
  className = '',
}: SectionHeadingProps) {
  const isCentered = align === 'center';
  const isDark = tone === 'dark';

  return (
    <div
      className={`flex flex-col gap-4 ${
        isCentered
          ? 'items-center text-center mx-auto max-w-3xl'
          : 'md:flex-row md:items-end md:justify-between'
      } ${className}`}
    >
      <div className={isCentered ? 'flex flex-col items-center' : 'max-w-2xl'}>
        <div
          className={`inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase mb-2.5 ${
            isDark ? 'text-[#C5A059]' : 'text-[#9A7835]'
          }`}
        >
          <span className="h-[1.5px] w-6 bg-[#C5A059]" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h2
          className={`text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-snug ${
            isDark ? 'text-white' : 'text-[#0A0A0A]'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-3 text-sm sm:text-base leading-relaxed ${
              isDark ? 'text-[#A1A1AA]' : 'text-[#52525B]'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
