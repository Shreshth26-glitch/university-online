"use client";

import * as React from "react";
import { X } from "lucide-react";
import { LeadForm } from "./LeadForm";

export function ApplyModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeProgram, setActiveProgram] = React.useState<{
    programValue?: string;
    programSlug?: string;
    programName?: string;
    lockProgram?: boolean;
    section?: string;
  }>({});
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    const handleOpenModal = (
      e: CustomEvent<{
        programValue?: string;
        programSlug?: string;
        programName?: string;
        lockProgram?: boolean;
        section?: string;
      }>
    ) => {
      triggerRef.current = document.activeElement as HTMLElement;
      setActiveProgram(e.detail || {});
      setIsOpen(true);
    };

    window.addEventListener("open-apply-modal" as any, handleOpenModal as any);
    return () => {
      window.removeEventListener("open-apply-modal" as any, handleOpenModal as any);
    };
  }, []);

  const handleClose = React.useCallback(() => {
    setIsOpen(false);
    setTimeout(() => {
      triggerRef.current?.focus();
    }, 50);
  }, []);

  React.useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            last.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === last) {
            first.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    setTimeout(() => {
      const firstInput = dialogRef.current?.querySelector<HTMLInputElement | HTMLButtonElement>(
        'input:not([type="hidden"]), button'
      );
      firstInput?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-apply-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div
        ref={dialogRef}
        className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[var(--card)] rounded-[12px] border border-[var(--border)] shadow-2xl p-6 sm:p-8"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--border)]">
          <div>
            <h2 id="modal-apply-title" className="text-xl font-bold text-[var(--heading)] tracking-tight">
              Apply for Admission
            </h2>
            <p className="text-xs text-[var(--text)] mt-0.5">
              Online Manipal Academic Admissions Office
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close application dialog"
            className="w-11 h-11 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[8px] text-[var(--text)] hover:text-[var(--heading)] hover:bg-[var(--bg-alt)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--primary)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <LeadForm
          initialProgram={activeProgram.programValue}
          lockedProgramName={activeProgram.programName}
          lockedProgramSlug={activeProgram.programSlug}
          isProgramLocked={activeProgram.lockProgram}
          sectionName={activeProgram.section || "apply_modal"}
          isModal
        />
      </div>
    </div>
  );
}
