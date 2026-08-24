import React from 'react';

interface AppInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

export const AppInput = React.forwardRef<HTMLInputElement, AppInputProps>(
  (
    {
      label,
      helperText,
      error,
      leftIcon,
      rightIcon,
      className = '',
      containerClassName = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? `input-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);

    return (
      <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label htmlFor={inputId} className="text-xs font-bold text-[var(--ink)] flex items-center justify-between">
            <span>{label}</span>
            {props.required && <span className="text-rose-500 text-xs font-normal">* مطلوب</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-light)] pointer-events-none">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full bg-[var(--paper-2)] border text-[var(--ink)] placeholder-[var(--ink-light)]/60 text-sm rounded-xl py-2.5 transition-all focus:outline-none focus:ring-2 focus:ring-[var(--olive)] focus:border-transparent ${
              leftIcon ? 'pr-10' : 'pr-3.5'
            } ${rightIcon ? 'pl-10' : 'pl-3.5'} ${
              error
                ? 'border-rose-500 bg-rose-50/20 focus:ring-rose-500'
                : 'border-[var(--paper-border)] hover:border-[var(--olive)]/40'
            } ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-light)]">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">{error}</span>}
        {!error && helperText && (
          <span className="text-[11px] text-[var(--ink-light)]">{helperText}</span>
        )}
      </div>
    );
  }
);

AppInput.displayName = 'AppInput';
