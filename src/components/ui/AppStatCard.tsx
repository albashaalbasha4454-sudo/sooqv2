import React from 'react';
import { AppCard } from './AppCard';

interface AppStatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  variant?: 'default' | 'olive' | 'copper' | 'accent';
  onClick?: () => void;
}

export const AppStatCard: React.FC<AppStatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = 'default',
  onClick,
}) => {
  const iconBgStyles = {
    default: 'bg-[var(--paper-2)] text-[var(--ink)] border border-[var(--paper-border)]',
    olive: 'bg-[var(--olive)]/15 text-[var(--olive)] border border-[var(--olive)]/30',
    copper: 'bg-[var(--copper)]/15 text-[var(--copper)] border border-[var(--copper)]/30',
    accent: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
  };

  return (
    <AppCard
      variant="default"
      onClick={onClick}
      className={`relative overflow-hidden flex flex-col justify-between ${
        onClick ? 'cursor-pointer hover:border-[var(--olive)]/50 active:scale-[0.99]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1">
          <span className="text-xs font-bold text-[var(--ink-light)]">{title}</span>
          <div className="text-xl sm:text-2xl font-black text-[var(--ink)] tracking-tight mt-1">
            {value}
          </div>
        </div>
        <div className={`p-2.5 rounded-xl shrink-0 ${iconBgStyles[variant]}`}>
          {icon}
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center gap-2 pt-2 border-t border-[var(--paper-border)]/60 text-xs">
          {trend && (
            <span
              className={`font-bold px-1.5 py-0.5 rounded-md text-[10px] ${
                trend.isPositive
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
              }`}
            >
              {trend.value}
            </span>
          )}
          {subtitle && (
            <span className="text-[var(--ink-light)] truncate text-[11px]">{subtitle}</span>
          )}
        </div>
      )}
    </AppCard>
  );
};
