"use client";

import * as React from "react";
import { X } from "lucide-react";
import { EnquiryForm } from "./enquiry-form";

export interface EnquiryModalDetail {
  courseSlug?: string;
  courseName?: string;
  section?: string;
}

export interface EnquiryModalProps {
  initialDetail?: EnquiryModalDetail | null;
}

export function EnquiryModal({ initialDetail = null }: EnquiryModalProps) {
  const [isOpen, setIsOpen] = React.useState(Boolean(initialDetail));
  const [detail, setDetail] = React.useState<EnquiryModalDetail>(
    initialDetail || {}
  );
  const [viewportMaxHeight, setViewportMaxHeight] = React.useState<
    number | null
  >(null);

  const dialogRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLElement | null>(
    typeof document !== "undefined"
      ? (document.activeElement as HTMLElement | null)
      : null
  );

  React.useEffect(() => {
    const handleOpen = (e: CustomEvent<EnquiryModalDetail>) => {
      triggerRef.current = document.activeElement as HTMLElement | null;
      setDetail(e.detail || {});
      setIsOpen(true);
    };

    window.addEventListener("open-enquiry-modal" as any, handleOpen as any);
    return () => {
      window.removeEventListener("open-enquiry-modal" as any, handleOpen as any);
    };
  }, []);

  const handleClose = React.useCallback(() => {
    setIsOpen(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("close-enquiry-modal"));
    }
    setTimeout(() => {
      triggerRef.current?.focus();
    }, 40);
  }, []);

  // Body scroll lock, Esc close, Tab focus trap, and initial focus
  React.useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const updateViewportHeight = () => {
      if (window.visualViewport) {
        setViewportMaxHeight(Math.max(320, Math.floor(window.visualViewport.height - 12)));
      }
    };

    updateViewportHeight();
    window.visualViewport?.addEventListener("resize", updateViewportHeight);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([type="hidden"]):not([disabled]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            last.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            first.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    const focusTimer = setTimeout(() => {
      const firstField =
        dialogRef.current?.querySelector<HTMLElement>(
          'input:not([type="hidden"]):not([tabindex="-1"])'
        ) ||
        dialogRef.current?.querySelector<HTMLElement>(
          'select:not([tabindex="-1"])'
        ) ||
        dialogRef.current?.querySelector<HTMLElement>("button");
      firstField?.focus();
    }, 60);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.visualViewport?.removeEventListener("resize", updateViewportHeight);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const headingCourse = detail.courseName || "Online Programs";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      aria-describedby="enquiry-modal-subtitle"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal Sheet / Dialog */}
      <div
        ref={dialogRef}
        style={
          viewportMaxHeight
            ? { maxHeight: `${viewportMaxHeight}px` }
            : undefined
        }
        className="relative z-10 w-full sm:max-w-md max-h-[96dvh] overflow-y-auto bg-[var(--card)] rounded-t-[16px] sm:rounded-[12px] border border-[var(--border)] shadow-2xl px-4 pt-3.5 pb-[calc(14px+env(safe-area-inset-bottom))] sm:p-6 animate-step-enter"
      >
        <div className="flex items-start justify-between gap-2 pb-2 mb-2.5 sm:pb-3 sm:mb-3.5 border-b border-[var(--border)]">
          <div className="min-w-0">
            <h2
              id="enquiry-modal-title"
              className="text-base sm:text-xl font-bold text-[var(--heading)] tracking-tight leading-snug"
            >
              Enquire about {headingCourse}
            </h2>
            <p
              id="enquiry-modal-subtitle"
              className="text-xs text-[var(--text)] mt-0.5 leading-snug"
            >
              Share your details below and we will call you back shortly.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close enquiry dialog"
            className="w-11 h-11 min-w-[44px] min-h-[44px] -mt-1 -mr-1.5 flex items-center justify-center rounded-[8px] text-[var(--text)] hover:text-[var(--heading)] hover:bg-[var(--bg-alt)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--primary)] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <EnquiryForm
          key={`${detail.courseSlug || "none"}-${detail.section || "modal"}`}
          defaultCourseSlug={detail.courseSlug}
          sectionName={detail.section || "enquiry_modal"}
          isModal
          onClose={handleClose}
        />
      </div>
    </div>
  );
}
