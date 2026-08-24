import React from 'react';

export type BadgeVariant = 'olive' | 'copper' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type BadgeSize = 'sm' | 'md';

interface AppBadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export const AppBadge: React.FC<AppBadgeProps> = ({
  variant = 'neutral',
  size = 'md',
  children,
  icon,
  className = '',
}) => {
  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 font-semibold',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-bold',
  };

  const variantStyles = {
    olive: 'bg-[var(--olive)]/15 text-[var(--olive-dark)] dark:text-[var(--olive-light)] border border-[var(--olive)]/30',
    copper: 'bg-[var(--copper)]/15 text-[var(--copper-dark)] dark:text-[var(--copper-light)] border border-[var(--copper)]/30',
    success: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30',
    warning: 'bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/30',
    danger: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30',
    info: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/30',
    neutral: 'bg-[var(--paper-2)] text-[var(--ink)] border border-[var(--paper-border)]',
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full select-none whitespace-nowrap transition-colors ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
