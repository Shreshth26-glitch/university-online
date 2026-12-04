"use client";

import * as React from "react";
import Link from "next/link";
import { buildApplyUrl, trackApplyClick } from "@/lib/apply";

interface MobileApplyBarProps {
  programId: string;
  programSlug: string;
  programName: string;
  feeLabel: string;
}

export function MobileApplyBar({
  programSlug,
  feeLabel,
}: MobileApplyBarProps) {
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

      const formEl =
        document.getElementById("course-apply-card") ||
        document.getElementById("lead-form");
      let formInView = false;
      if (formEl) {
        const rect = formEl.getBoundingClientRect();
        if (
          rect.width > 0 &&
          rect.height > 0 &&
          rect.top < window.innerHeight &&
          rect.bottom > 0
        ) {
          formInView = true;
        }
      }

      setIsHidden(
        Boolean(modalOpen || inputFocused || viewportShrunk || formInView)
      );
    };

    checkVisibility();
    window.addEventListener("focusin", checkVisibility);
    window.addEventListener("focusout", checkVisibility);
    window.addEventListener("scroll", checkVisibility, { passive: true });
    window.addEventListener("resize", checkVisibility);
    window.visualViewport?.addEventListener("resize", checkVisibility);

    const observer = new MutationObserver(checkVisibility);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("focusin", checkVisibility);
      window.removeEventListener("focusout", checkVisibility);
      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);
      window.visualViewport?.removeEventListener("resize", checkVisibility);
      observer.disconnect();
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

        <Link
          href={buildApplyUrl(programSlug)}
          onClick={() =>
            trackApplyClick({
              program: programSlug,
              programSlug,
              section: "mobile_sticky_bar",
            })
          }
          className="shrink-0 min-h-[44px] h-11 px-6 rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] font-semibold text-base inline-flex items-center justify-center shadow-sm transition-[transform,opacity] duration-100 active:scale-[0.98] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          Apply Now
        </Link>
      </div>
    </div>
  );
}
