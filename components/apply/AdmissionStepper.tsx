"use client";

import * as React from "react";
import { Check } from "lucide-react";

export interface StepDefinition {
  step: number;
  title: string;
}

export const ADMISSION_STEPS: StepDefinition[] = [
  { step: 1, title: "Contact" },
  { step: 2, title: "Academic profile" },
  { step: 3, title: "Location & consent" },
  { step: 4, title: "Confirmation" },
];

interface AdmissionStepperProps {
  currentStep: number;
  onSelectStep: (step: number) => void;
}

export function AdmissionStepper({
  currentStep,
  onSelectStep,
}: AdmissionStepperProps) {
  const currentDef =
    ADMISSION_STEPS.find((s) => s.step === currentStep) || ADMISSION_STEPS[0];
  const progressPercent = (currentStep / ADMISSION_STEPS.length) * 100;

  return (
    <div className="mb-8">
      {/* Compact Mobile Progress Bar (< 768px) */}
      <div className="md:hidden bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-4">
        <div className="flex items-center justify-between text-xs font-bold mb-2">
          <span className="text-[var(--primary)] uppercase tracking-wider">
            Step {currentStep} of 4
          </span>
          <span className="text-[var(--heading)]">{currentDef.title}</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[var(--bg-alt)] overflow-hidden">
          <div
            className="h-full bg-[var(--primary)] rounded-full transition-[width] duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {currentStep > 1 && currentStep < 4 && (
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-[var(--border)]">
            <span className="text-[11px] text-[var(--text)]">Edit completed:</span>
            {ADMISSION_STEPS.filter((s) => s.step < currentStep).map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => onSelectStep(s.step)}
                className="text-xs font-semibold text-[var(--primary)] hover:underline px-2 py-1 min-h-[36px] rounded-[6px] bg-[var(--tint)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
              >
                {s.step}. {s.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Numbered Stepper (>= 768px) */}
      <nav aria-label="Application Progress" className="hidden md:block">
        <ol className="grid grid-cols-4 gap-4">
          {ADMISSION_STEPS.map((item) => {
            const isCompleted = item.step < currentStep;
            const isActive = item.step === currentStep;
            const canClick = isCompleted && currentStep < 4;

            return (
              <li key={item.step}>
                {canClick ? (
                  <button
                    type="button"
                    onClick={() => onSelectStep(item.step)}
                    className="w-full min-h-[48px] text-left p-3.5 rounded-[12px] border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  >
                    <span className="w-8 h-8 rounded-full bg-[var(--tint)] text-[var(--primary)] font-bold text-xs flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)] block">
                        Step {item.step}
                      </span>
                      <span className="text-sm font-bold text-[var(--heading)] truncate block">
                        {item.title}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div
                    aria-current={isActive ? "step" : undefined}
                    className={`w-full min-h-[48px] p-3.5 rounded-[12px] border flex items-center gap-3 ${
                      isActive
                        ? "border-[var(--primary)] bg-[var(--tint)]/60"
                        : "border-[var(--border)] bg-[var(--bg-alt)] opacity-75"
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                        isActive
                          ? "bg-[var(--primary)] text-[var(--primary-contrast)]"
                          : isCompleted
                          ? "bg-[var(--tint)] text-[var(--primary)]"
                          : "bg-[var(--card)] text-[var(--text)] border border-[var(--border)]"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        item.step
                      )}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-wider block ${
                          isActive ? "text-[var(--primary)]" : "text-[var(--text)]"
                        }`}
                      >
                        Step {item.step}
                      </span>
                      <span className="text-sm font-bold text-[var(--heading)] truncate block">
                        {item.title}
                      </span>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
