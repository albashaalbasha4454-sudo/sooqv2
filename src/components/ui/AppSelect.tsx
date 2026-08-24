import React from 'react';

interface Option {
  value: string;
  label: string;
  disabled?: boolean;
}

interface AppSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Option[];
  error?: string;
  helperText?: string;
  containerClassName?: string;
}

export const AppSelect: React.FC<AppSelectProps> = ({
  label,
  options,
  error,
  helperText,
  containerClassName = '',
  className = '',
  id,
  ...props
}) => {
  const selectId = id || (label ? `select-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);

  return (
    <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={selectId} className="text-xs font-bold text-[var(--ink)] flex items-center justify-between">
          <span>{label}</span>
          {props.required && <span className="text-rose-500 text-xs font-normal">* مطلوب</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full bg-[var(--paper-2)] border text-[var(--ink)] text-sm rounded-xl py-2.5 px-3.5 transition-all focus:outline-none focus:ring-2 focus:ring-[var(--olive)] focus:border-transparent ${
          error
            ? 'border-rose-500 bg-rose-50/20 focus:ring-rose-500'
            : 'border-[var(--paper-border)] hover:border-[var(--olive)]/40'
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">{error}</span>}
      {!error && helperText && (
        <span className="text-[11px] text-[var(--ink-light)]">{helperText}</span>
      )}
    </div>
  );
};
