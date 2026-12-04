"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import {
  openEnquiryModal,
  prefetchEnquiryModal,
  handleBrochureAction,
} from "@/lib/enquiry";
import { Download, Share2, Check, ArrowRight } from "lucide-react";

interface ProgramHeroActionsProps {
  programId: string;
  programSlug: string;
  programName: string;
}

export function ProgramHeroActions({
  programId,
  programSlug,
  programName,
}: ProgramHeroActionsProps) {
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const isMobileTouch =
      window.innerWidth < 768 && typeof navigator.share === "function";

    if (isMobileTouch) {
      try {
        await navigator.share({
          title: programName,
          text: `Explore ${programName} on Online Manipal`,
          url: shareUrl,
        });
        setToastMessage("Shared program link!");
        setTimeout(() => setToastMessage(null), 3000);
        return;
      } catch {
        // Fallback to clipboard copy if user dismissed or Web Share blocked
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setToastMessage("Program link copied to clipboard!");
    } catch {
      setToastMessage("Copy this link: " + shareUrl);
    }

    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="relative flex flex-wrap items-center gap-3">
      <button
        type="button"
        onMouseEnter={() => prefetchEnquiryModal()}
        onFocus={() => prefetchEnquiryModal()}
        onClick={() =>
          openEnquiryModal({
            courseSlug: programSlug,
            courseName: programName,
            section: "program_hero",
          })
        }
        className="w-full sm:w-auto h-12 min-h-[48px] px-7 text-base font-semibold rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] hover:opacity-90 shadow-sm transition-[transform,opacity] duration-100 active:scale-[0.98] inline-flex items-center justify-center gap-2 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
      >
        <span>Enquire Now</span>
        <ArrowRight
          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </button>

      <Button
        variant="outline"
        size="lg"
        onClick={() =>
          handleBrochureAction({
            programValue: programId,
            programSlug,
            programName,
            section: "program_hero",
          })
        }
        className="w-full sm:w-auto inline-flex items-center gap-2"
      >
        <Download className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
        <span>Download Brochure</span>
      </Button>

      <Button
        variant="secondary"
        size="md"
        onClick={handleShare}
        aria-label={`Share ${programName}`}
        className="min-h-[48px] px-4 inline-flex items-center gap-2"
      >
        {toastMessage ? (
          <Check className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
        ) : (
          <Share2 className="w-4 h-4 text-[var(--heading)]" aria-hidden="true" />
        )}
        <span>{toastMessage ? "Copied" : "Share"}</span>
      </Button>

      {/* Accessible Share Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 bg-[var(--heading)] text-[var(--primary-contrast)] text-xs font-semibold px-4 py-3 rounded-[8px] shadow-xl flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-[var(--primary)] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
