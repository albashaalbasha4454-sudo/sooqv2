import React from 'react';

interface AppCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'paper' | 'bordered' | 'elevated' | 'glass';
  children: React.ReactNode;
}

export const AppCard: React.FC<AppCardProps> = ({
  variant = 'default',
  children,
  className = '',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs',
    paper: 'bg-[var(--paper-2)] border border-[var(--paper-border)] shadow-2xs',
    bordered: 'bg-transparent border border-[var(--paper-border)]',
    elevated: 'bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-md',
    glass: 'bg-[var(--paper-card)]/80 backdrop-blur-md border border-[var(--paper-border)] shadow-sm',
  };

  return (
    <div
      className={`rounded-2xl p-4 sm:p-5 transition-all ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
