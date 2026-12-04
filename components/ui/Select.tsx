import * as React from "react";
import { cn } from "@/lib/utils";

export interface Option {
  value: string;
  label: string;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Option[];
  placeholder?: string;
  error?: string;
  helperText?: string;
  compact?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      options,
      placeholder,
      error,
      helperText,
      compact = false,
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || React.useId();
    const errorId = `${selectId}-error`;
    const helperId = `${selectId}-helper`;

    return (
      <div
        className={cn(
          "w-full max-w-full min-w-0",
          compact ? "space-y-1" : "space-y-1.5"
        )}
      >
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-semibold text-[var(--heading)]"
          >
            {label}
            {props.required && <span className="text-[var(--primary)] ml-1">*</span>}
          </label>
        )}
        <div className="relative w-full max-w-full min-w-0">
          <select
            id={selectId}
            ref={ref}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            style={{ width: "100%", maxWidth: "100%" }}
            className={cn(
              "block w-full max-w-full min-w-0 h-12 min-h-[48px] px-3.5 pr-10 text-base bg-[var(--card)] text-[var(--heading)] border border-[var(--border)] rounded-[8px] appearance-none transition-[opacity,transform] duration-150 ease-in-out focus-visible:outline-none focus-visible:border-[var(--primary)] focus-visible:ring-1 focus-visible:ring-[var(--primary)] text-ellipsis overflow-hidden",
              error && "border-[var(--primary)]",
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[var(--bg)] text-[var(--heading)]">
                {opt.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[var(--text)]">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {error ? (
          <p id={errorId} className="text-xs font-medium text-[var(--primary)]">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-[var(--text)]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = "Select";

