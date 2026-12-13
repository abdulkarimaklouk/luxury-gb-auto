import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant =
  | 'primary'
  | 'primary-light'
  | 'secondary'
  | 'secondary-light'
  | 'ghost'
  | 'whatsapp';
type ButtonSize = 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0A0A0A] text-white hover:bg-[#1E1E22] active:bg-black border border-[#0A0A0A] hover:border-[#C5A059] font-semibold shadow-sm',
  'primary-light':
    'bg-white text-[#0A0A0A] hover:bg-[#F2F2EF] active:bg-[#E5E5E0] border border-white font-semibold shadow-sm',
  secondary:
    'bg-white text-[#0A0A0A] border border-[#0A0A0A]/20 hover:border-[#0A0A0A] hover:bg-[#F7F7F5] font-medium',
  'secondary-light':
    'bg-transparent text-white border border-white/25 hover:border-white hover:bg-white/10 font-medium',
  ghost:
    'bg-transparent text-[#52525B] hover:text-[#0A0A0A] hover:bg-black/5 border border-transparent font-medium',
  whatsapp:
    'bg-[#0F5132] text-white hover:bg-[#146C43] border border-[#146C43] font-semibold shadow-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[48px] px-5 py-2.5 text-sm',
  lg: 'min-h-[52px] px-7 py-3 text-base',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2.5 rounded-lg transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';

type NativeButtonProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: undefined;
    href?: undefined;
  };

type RouterLinkButtonProps = BaseProps & {
  to: string;
  href?: undefined;
  onClick?: () => void;
};

type AnchorButtonProps = BaseProps & {
  href: string;
  to?: undefined;
  target?: string;
  rel?: string;
  onClick?: () => void;
};

export type ButtonProps =
  | NativeButtonProps
  | RouterLinkButtonProps
  | AnchorButtonProps;

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if ('to' in props && props.to !== undefined) {
    return (
      <Link to={props.to} onClick={props.onClick} className={classes}>
        {children}
      </Link>
    );
  }

  if ('href' in props && props.href !== undefined) {
    return (
      <a
        href={props.href}
        target={props.target}
        rel={props.rel}
        onClick={props.onClick}
        className={classes}
      >
        {children}
      </a>
    );
  }

  const { type = 'button', ...buttonRest } = props as NativeButtonProps;
  return (
    <button type={type} className={classes} {...buttonRest}>
      {children}
    </button>
  );
}
