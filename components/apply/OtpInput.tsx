"use client";

import * as React from "react";

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  onComplete?: (code: string) => void;
}

export function OtpInput({
  value,
  onChange,
  disabled = false,
  error,
  onComplete,
}: OtpInputProps) {
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const updateDigits = (nextDigits: string[], focusIndex?: number) => {
    const joined = nextDigits.join("").slice(0, 6);
    onChange(joined);

    if (typeof focusIndex === "number") {
      inputRefs.current[Math.max(0, Math.min(5, focusIndex))]?.focus();
    }

    if (joined.length === 6 && onComplete) {
      onComplete(joined);
    }
  };

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (!raw) {
      const next = [...digits];
      next[index] = "";
      updateDigits(next);
      return;
    }

    // Handle multi-char OS SMS autofill or mobile paste inside single box
    if (raw.length > 1) {
      const chars = raw.slice(0, 6 - index).split("");
      const next = [...digits];
      chars.forEach((c, offset) => {
        if (index + offset < 6) {
          next[index + offset] = c;
        }
      });
      const nextFocus = Math.min(5, index + chars.length);
      updateDigits(next, nextFocus);
      return;
    }

    const next = [...digits];
    next[index] = raw;
    updateDigits(next, index < 5 ? index + 1 : index);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        updateDigits(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        updateDigits(next, index - 1);
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const next = ["", "", "", "", "", ""];
    if (pasted.length === 6) {
      for (let i = 0; i < 6; i++) {
        next[i] = pasted[i];
      }
      updateDigits(next, 5);
      return;
    }

    for (let i = 0; i < 6; i++) {
      next[i] = digits[i];
    }
    pasted.split("").forEach((char, offset) => {
      if (index + offset < 6) {
        next[index + offset] = char;
      }
    });
    updateDigits(next, Math.min(5, index + pasted.length - 1));
  };

  return (
    <div
      role="group"
      aria-label="Six-digit one-time passcode"
      className="flex items-center gap-2 sm:gap-3"
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          id={idx === 0 ? "otp-digit-0" : `otp-digit-${idx}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={idx === 0 ? 6 : 1}
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${idx + 1} of 6`}
          aria-invalid={Boolean(error)}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(idx, e)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={(e) => handlePaste(idx, e)}
          onFocus={(e) => e.target.select()}
          className={`w-11 h-12 min-w-[44px] min-h-[48px] sm:w-12 text-center text-base font-bold rounded-[8px] border bg-[var(--card)] text-[var(--heading)] tabular-nums transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]/30 disabled:opacity-50 ${
            error ? "border-[var(--primary)]" : "border-[var(--border)]"
          }`}
        />
      ))}
    </div>
  );
}
