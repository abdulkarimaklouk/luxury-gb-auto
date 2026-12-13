import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'whatsapp';
type ButtonSize = 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#D4BD82] text-[#111111] hover:bg-[#E7D5A3] active:bg-[#A68E52] border border-[#D4BD82] font-semibold shadow-[0_8px_24px_rgba(212,189,130,0.18)]',
  secondary:
    'bg-transparent text-[#F4F3EF] border border-[#D4BD82]/40 hover:border-[#D4BD82] hover:bg-[#D4BD82]/10 font-medium',
  ghost:
    'bg-transparent text-[#B8B4AA] hover:text-[#F4F3EF] hover:bg-white/5 border border-transparent font-medium',
  whatsapp:
    'bg-[#1B7F45] text-[#FFFFFF] hover:bg-[#219653] border border-[#25A25A]/50 font-semibold shadow-[0_8px_24px_rgba(27,127,69,0.24)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[48px] px-5 py-2.5 text-sm',
  lg: 'min-h-[52px] px-7 py-3 text-base',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2.5 rounded-xl transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';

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
