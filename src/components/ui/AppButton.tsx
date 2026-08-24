import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'copper' | 'danger' | 'ghost' | 'outline' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children?: React.ReactNode;
}

export const AppButton: React.FC<AppButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-bold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 select-none rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2';

  const sizeStyles: Record<ButtonSize, string> = {
    sm: 'text-xs px-3 py-1.5 min-h-[34px] gap-1.5',
    md: 'text-sm px-4 py-2.5 min-h-[42px] gap-2',
    lg: 'text-base px-6 py-3 min-h-[48px] gap-2.5',
    icon: 'p-2 min-h-[38px] min-w-[38px]',
  };

  const variantStyles: Record<ButtonVariant, string> = {
    primary: 'bg-[var(--olive)] text-white hover:bg-[var(--olive-dark)] focus:ring-[var(--olive)] shadow-sm hover:shadow',
    copper: 'bg-[var(--copper)] text-white hover:bg-[var(--copper-dark)] focus:ring-[var(--copper)] shadow-sm hover:shadow',
    secondary: 'bg-[var(--paper-2)] text-[var(--ink)] border border-[var(--paper-border)] hover:bg-[var(--paper-border)] focus:ring-[var(--olive)] shadow-2xs',
    outline: 'border border-[var(--olive)]/30 text-[var(--olive)] hover:bg-[var(--olive)]/10 focus:ring-[var(--olive)]',
    ghost: 'text-[var(--ink-light)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)] focus:ring-[var(--olive)]',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500 shadow-sm',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500 shadow-sm',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      {children}
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};
