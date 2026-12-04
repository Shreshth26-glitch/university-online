"use client";

import * as React from "react";
import { openEnquiryModal, prefetchEnquiryModal } from "@/lib/enquiry";

interface MobileEnquireBarProps {
  programId: string;
  programSlug: string;
  programName: string;
  feeLabel: string;
}

export function MobileEnquireBar({
  programSlug,
  programName,
  feeLabel,
}: MobileEnquireBarProps) {
  const [isHidden, setIsHidden] = React.useState(false);

  React.useEffect(() => {
    const checkVisibility = () => {
      const modalOpen = !!document.querySelector(
        '[role="dialog"][aria-modal="true"]'
      );

      const activeTag = document.activeElement?.tagName;
      const inputFocused =
        activeTag === "INPUT" ||
        activeTag === "TEXTAREA" ||
        activeTag === "SELECT";
      const viewportShrunk =
        window.visualViewport &&
        window.visualViewport.height < window.innerHeight * 0.78;

      setIsHidden(Boolean(modalOpen || inputFocused || viewportShrunk));
    };

    window.addEventListener("open-enquiry-modal" as any, checkVisibility);
    window.addEventListener("close-enquiry-modal" as any, checkVisibility);
    window.addEventListener("focusin", checkVisibility);
    window.addEventListener("focusout", checkVisibility);
    window.visualViewport?.addEventListener("resize", checkVisibility);

    return () => {
      window.removeEventListener("open-enquiry-modal" as any, checkVisibility);
      window.removeEventListener("close-enquiry-modal" as any, checkVisibility);
      window.removeEventListener("focusin", checkVisibility);
      window.removeEventListener("focusout", checkVisibility);
      window.visualViewport?.removeEventListener("resize", checkVisibility);
    };
  }, []);

  return (
    <div
      className={`lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--card)] border-t border-[var(--border)] shadow-[0_-6px_20px_rgba(15,23,42,0.08)] pt-3 px-4 pb-[calc(12px+env(safe-area-inset-bottom))] transition-[transform,opacity] duration-200 ${
        isHidden
          ? "translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      }`}
      aria-hidden={isHidden}
    >
      <div className="flex items-center justify-between gap-3 max-w-2xl mx-auto">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold text-[var(--text)] uppercase tracking-wider block">
            Program Fee
          </span>
          <span className="text-xs sm:text-sm font-bold text-[var(--heading)] truncate block">
            {feeLabel}
          </span>
        </div>

        <button
          type="button"
          onMouseEnter={() => prefetchEnquiryModal()}
          onFocus={() => prefetchEnquiryModal()}
          onClick={() =>
            openEnquiryModal({
              courseSlug: programSlug,
              courseName: programName,
              section: "mobile_sticky_bar",
            })
          }
          className="shrink-0 min-h-[44px] h-11 px-6 rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] font-semibold text-base inline-flex items-center justify-center shadow-sm transition-[transform,opacity] duration-100 active:scale-[0.98] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
        >
          Enquire Now
        </button>
      </div>
    </div>
  );
}
