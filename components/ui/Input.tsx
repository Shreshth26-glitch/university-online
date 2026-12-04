import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  prefixText?: string;
  compact?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      prefixText,
      compact = false,
      id,
      type = "text",
      ...props
    },
    ref
  ) => {
    const inputId = id || React.useId();
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div
        className={cn(
          "w-full max-w-full min-w-0",
          compact ? "space-y-1" : "space-y-1.5"
        )}
      >
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-[var(--heading)]"
          >
            {label}
            {props.required && <span className="text-[var(--primary)] ml-1">*</span>}
          </label>
        )}
        <div className="relative flex items-center w-full max-w-full min-w-0">
          {prefixText && (
            <span className="inline-flex items-center px-3.5 h-12 min-h-[48px] border border-r-0 border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text)] text-base rounded-l-[8px] font-medium select-none shrink-0">
              {prefixText}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            type={type}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(
              "w-full min-w-0 h-12 min-h-[48px] px-3.5 text-base bg-[var(--card)] text-[var(--heading)] border border-[var(--border)] transition-[opacity,transform] duration-150 ease-in-out placeholder:text-[var(--text)]/60 focus-visible:outline-none focus-visible:border-[var(--primary)] focus-visible:ring-1 focus-visible:ring-[var(--primary)]",
              prefixText ? "rounded-r-[8px]" : "rounded-[8px]",
              error && "border-[var(--primary)] focus-visible:ring-[var(--primary)]",
              className
            )}
            {...props}
          />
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

Input.displayName = "Input";

