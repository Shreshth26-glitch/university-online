"use client";

import * as React from "react";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Lock } from "lucide-react";

export interface SharedContactValues {
  fullName: string;
  mobile: string;
  email?: string;
  consent?: boolean;
}

export interface SharedContactFieldsProps {
  values: SharedContactValues;
  errors: Record<string, string | undefined>;
  onChangeField: (field: keyof SharedContactValues, value: string | boolean) => void;
  onBlurField?: (field: keyof SharedContactValues) => void;
  showEmail?: boolean;
  showConsent?: boolean;
  lockedProgramName?: string;
}

export function SharedContactFields({
  values,
  errors,
  onChangeField,
  onBlurField,
  showEmail = false,
  showConsent = false,
  lockedProgramName,
}: SharedContactFieldsProps) {
  return (
    <div className="space-y-4">
      <Input
        label="Full Name"
        placeholder="Enter your full name"
        autoComplete="name"
        required
        value={values.fullName}
        onChange={(e) => onChangeField("fullName", e.target.value)}
        onBlur={() => onBlurField?.("fullName")}
        error={errors.fullName}
      />

      <Input
        label="Mobile Number"
        placeholder="10-digit mobile number"
        prefixText="+91"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={14}
        required
        value={values.mobile}
        onChange={(e) => onChangeField("mobile", e.target.value)}
        onBlur={() => onBlurField?.("mobile")}
        error={errors.mobile}
      />

      {showEmail && (
        <Input
          label="Email Address"
          placeholder="name@example.com"
          type="email"
          autoComplete="email"
          required
          value={values.email || ""}
          onChange={(e) => onChangeField("email", e.target.value)}
          onBlur={() => onBlurField?.("email")}
          error={errors.email}
        />
      )}

      {lockedProgramName && (
        <div className="w-full space-y-1.5">
          <span className="text-sm font-semibold text-[var(--heading)] flex items-center justify-between">
            <span>Selected Program</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--primary)] font-semibold">
              <Lock className="w-3 h-3" aria-hidden="true" />
              Preselected
            </span>
          </span>
          <div className="min-h-[48px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-2.5 text-sm font-semibold text-[var(--heading)] flex items-center">
            {lockedProgramName}
          </div>
        </div>
      )}

      {showConsent && (
        <div className="pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(values.consent)}
              onChange={(e) => onChangeField("consent", e.target.checked)}
              aria-invalid={Boolean(errors.consent)}
              className="mt-1 w-4 h-4 rounded border-[var(--border)] accent-[var(--primary)]"
            />
            <span className="text-xs text-[var(--text)] leading-relaxed">
              I agree to the{" "}
              <Link
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--link)] underline"
              >
                Privacy Policy
              </Link>{" "}
              and authorize Online Manipal to contact me regarding admissions.
            </span>
          </label>
          {errors.consent && (
            <p className="text-xs font-medium text-[var(--primary)] mt-1.5">
              {errors.consent}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
