"use client";

import * as React from "react";
import { X, Download, CheckCircle2, FileText } from "lucide-react";
import { Button } from "./ui/Button";
import {
  SharedContactFields,
  type SharedContactValues,
} from "./forms/SharedLeadFields";
import {
  brochureFormSchema,
  fullNameSchema,
  mobileSchema,
  emailSchema,
} from "@/lib/validation/admission";
import { trackEvent } from "@/lib/apply";

export function BrochureModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isDownloaded, setIsDownloaded] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [values, setValues] = React.useState<SharedContactValues>({
    fullName: "",
    mobile: "",
    email: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string | undefined>>(
    {}
  );
  const [programInfo, setProgramInfo] = React.useState<{
    programName?: string;
    programSlug?: string;
    section?: string;
  }>({});
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const isSubmittingRef = React.useRef(false);

  React.useEffect(() => {
    const handleOpen = (
      e: CustomEvent<{
        programName?: string;
        programSlug?: string;
        section?: string;
      }>
    ) => {
      triggerRef.current = document.activeElement as HTMLElement;
      setProgramInfo(e.detail || {});
      setIsDownloaded(false);
      setValues({ fullName: "", mobile: "", email: "" });
      setErrors({});
      setIsOpen(true);
    };

    window.addEventListener("open-brochure-modal" as any, handleOpen as any);
    return () =>
      window.removeEventListener("open-brochure-modal" as any, handleOpen as any);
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
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    setTimeout(() => {
      const firstInput =
        dialogRef.current?.querySelector<HTMLElement>("input, button");
      firstInput?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose]);

  const validateField = (field: keyof SharedContactValues, val: string) => {
    const schema =
      field === "fullName"
        ? fullNameSchema
        : field === "mobile"
        ? mobileSchema
        : emailSchema;
    const res = schema.safeParse(val);
    setErrors((prev) => ({
      ...prev,
      [field]: res.success ? undefined : res.error.issues[0]?.message,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;

    const parsed = brochureFormSchema.safeParse({
      fullName: values.fullName,
      mobile: values.mobile,
      email: values.email || "",
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "fullName");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      setIsDownloaded(true);
      trackEvent("brochure_submit", {
        program: programInfo.programName || "Program",
        programSlug: programInfo.programSlug || "program",
        section: programInfo.section || "program_hero",
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-brochure-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        className="relative z-10 w-full max-w-md bg-[var(--card)] rounded-[12px] border border-[var(--border)] shadow-2xl p-6 sm:p-7"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--border)]">
          <div>
            <h2
              id="modal-brochure-title"
              className="text-lg font-bold text-[var(--heading)] tracking-tight"
            >
              Download Program Brochure
            </h2>
            {programInfo.programName && (
              <p className="text-xs text-[var(--primary)] font-semibold mt-0.5 line-clamp-1">
                {programInfo.programName}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close brochure modal"
            className="w-11 h-11 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[8px] text-[var(--text)] hover:text-[var(--heading)] hover:bg-[var(--bg-alt)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isDownloaded ? (
          <div
            role="status"
            aria-live="polite"
            className="py-4 text-center space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--heading)]">
                Brochure Ready
              </h3>
              <p className="text-xs text-[var(--text)] mt-1">
                Your syllabus &amp; fee placeholder package is unlocked below.
              </p>
            </div>
            <a
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(
                `Placeholder Program Brochure: ${programInfo.programName || "Program"} (${programInfo.programSlug || ""})\nStatus: Placeholder copy to be replaced with approved university brochure PDF.`
              )}`}
              download={`${programInfo.programSlug || "program"}-brochure-placeholder.txt`}
              onClick={() =>
                trackEvent("download_click", {
                  program: programInfo.programName || "Program",
                  programSlug: programInfo.programSlug,
                  section: "brochure_modal_file",
                })
              }
              className="w-full min-h-[44px] px-4 py-2.5 rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Placeholder: Download Brochure File</span>
            </a>
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--text)]">
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Placeholder brochure asset (pending university PDF)</span>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-[var(--text)] leading-relaxed">
              Enter your details below to receive the curriculum &amp; placeholder brochure link.
            </p>
            <SharedContactFields
              values={values}
              errors={errors}
              onChangeField={(field, val) => {
                setValues((prev) => ({ ...prev, [field]: val }));
                if (errors[field]) validateField(field, String(val));
              }}
              onBlurField={(field) => validateField(field, String(values[field] ?? ""))}
              showEmail
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Preparing Brochure..." : "Unlock Brochure Download"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
