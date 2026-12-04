"use client";

import * as React from "react";
import Link from "next/link";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PROGRAM_OPTIONS } from "@/lib/data/program-options";
import {
  enquirySchema,
  type EnquiryFormInput,
  type EnquiryFormValues,
} from "@/lib/validation/enquiry";
import { submitEnquiry, type EnquiryField } from "@/lib/api/enquiry";
import { trackEnquiryEvent } from "@/lib/enquiry";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { CheckCircle2, AlertCircle } from "lucide-react";

const COURSE_OPTIONS = PROGRAM_OPTIONS.map((p) => ({
  value: p.slug,
  label: p.name,
}));

const enquiryFormResolver = zodResolver(enquirySchema) as any;

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface EnquiryFormProps {
  defaultCourseSlug?: string;
  lockCourse?: boolean;
  isModal?: boolean;
  sectionName?: string;
  onClose?: () => void;
  title?: string;
  subtitle?: string;
  id?: string;
}

export function EnquiryForm({
  defaultCourseSlug = "",
  lockCourse = false,
  isModal = false,
  sectionName = "hero_form",
  onClose,
  title,
  subtitle,
  id,
}: EnquiryFormProps) {
  const [status, setStatus] = React.useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [referenceId, setReferenceId] = React.useState<string>("");
  const [liveMessage, setLiveMessage] = React.useState<string>("");
  const [startedAt] = React.useState<number>(() => Date.now());

  const isSubmittingRef = React.useRef<boolean>(false);
  const idempotencyKeyRef = React.useRef<string>(generateIdempotencyKey());
  const successContainerRef = React.useRef<HTMLDivElement>(null);
  const formContainerRef = React.useRef<HTMLDivElement>(null);
  const consentErrorId = React.useId();

  const resolvedDefaultCourse = React.useMemo(() => {
    if (!defaultCourseSlug) return "";
    const match = PROGRAM_OPTIONS.find(
      (p) => p.slug === defaultCourseSlug || p.id === defaultCourseSlug
    );
    return match ? match.slug : "";
  }, [defaultCourseSlug]);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    setFocus,
    watch,
    formState: { errors },
  } = useForm<EnquiryFormInput>({
    mode: "onTouched",
    reValidateMode: "onChange",
    resolver: enquiryFormResolver,
    defaultValues: {
      fullName: "",
      mobile: "",
      email: "",
      course: resolvedDefaultCourse,
      consent: false,
      website: "",
      startedAt,
    },
  });

  const watchedCourse = watch("course");

  // Track enquiry_form_viewed once on mount
  React.useEffect(() => {
    trackEnquiryEvent("enquiry_form_viewed", {
      section: sectionName,
      course: resolvedDefaultCourse || undefined,
    });
  }, [sectionName, resolvedDefaultCourse]);

  // Sync defaultCourseSlug changes (e.g., modal opened for a different course)
  React.useEffect(() => {
    if (resolvedDefaultCourse) {
      setValue("course", resolvedDefaultCourse, {
        shouldValidate: Boolean(errors.course),
      });
    }
  }, [resolvedDefaultCourse, setValue, errors.course]);

  // Listen for Hero program chip selection when course is not locked
  React.useEffect(() => {
    if (lockCourse || isModal) return;

    const handleProgramSelect = (e: CustomEvent<{ programValue: string }>) => {
      const incoming = e.detail?.programValue;
      if (!incoming) return;
      const match = PROGRAM_OPTIONS.find(
        (p) => p.slug === incoming || p.id === incoming
      );
      if (match) {
        setValue("course", match.slug, { shouldValidate: true, shouldTouch: true });
      }
    };

    window.addEventListener("select-program" as any, handleProgramSelect as any);
    return () => {
      window.removeEventListener("select-program" as any, handleProgramSelect as any);
    };
  }, [lockCourse, isModal, setValue]);

  // Move focus to success message once submitted cleanly
  React.useEffect(() => {
    if (status === "success") {
      setLiveMessage("Thanks, we will contact you shortly.");
      const timer = setTimeout(() => {
        successContainerRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [status]);

  // Ensure focused input/submit remains visible when mobile virtual keyboard shrinks visualViewport
  const handleFocusIn = React.useCallback((e: React.FocusEvent<HTMLFormElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target || typeof window === "undefined") return;
    if (window.innerWidth >= 768) return;
    setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 120);
  }, []);

  const courseOptions = React.useMemo(() => {
    if (lockCourse && resolvedDefaultCourse) {
      const found = COURSE_OPTIONS.find((o) => o.value === resolvedDefaultCourse);
      return found ? [found] : COURSE_OPTIONS;
    }
    return COURSE_OPTIONS;
  }, [lockCourse, resolvedDefaultCourse]);

  const onValidSubmit = async (rawData: EnquiryFormInput) => {
    if (isSubmittingRef.current) return;

    const courseSlug =
      lockCourse && resolvedDefaultCourse
        ? resolvedDefaultCourse
        : rawData.course;

    const parsed = enquirySchema.safeParse({
      ...rawData,
      course: courseSlug,
      startedAt,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      if (firstIssue?.path[0]) {
        const field = String(firstIssue.path[0]) as FieldPath<EnquiryFormInput>;
        setError(field, { type: "manual", message: firstIssue.message });
        setFocus(field);
      }
      setLiveMessage("Please correct the highlighted errors before submitting.");
      trackEnquiryEvent("enquiry_error", {
        section: sectionName,
        course: courseSlug || "unknown",
        errorType: "validation_error",
      });
      return;
    }

    const validated: EnquiryFormValues = parsed.data;
    isSubmittingRef.current = true;
    setStatus("loading");
    setErrorMessage(null);
    setLiveMessage("Submitting your enquiry...");

    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        setStatus("error");
        setErrorMessage(
          "You appear to be offline. Your details are saved — please reconnect and try again."
        );
        setLiveMessage(
          "You appear to be offline. Please check your connection and try again."
        );
        trackEnquiryEvent("enquiry_error", {
          section: sectionName,
          course: validated.course,
          errorType: "offline",
        });
        return;
      }

      const res = await submitEnquiry({
        fullName: validated.fullName,
        mobile: validated.mobile,
        email: validated.email,
        course: validated.course,
        consent: validated.consent,
        website: validated.website,
        startedAt,
        idempotencyKey: idempotencyKeyRef.current,
        section: sectionName,
      });

      if (res.status === "success") {
        setReferenceId(res.referenceId);
        setStatus("success");
        // Rotate key after successful completion so a subsequent new enquiry gets a fresh key
        idempotencyKeyRef.current = generateIdempotencyKey();
        trackEnquiryEvent("enquiry_submitted", {
          section: sectionName,
          course: validated.course,
        });
        return;
      }

      if (res.status === "validation_error") {
        setStatus("error");
        setErrorMessage(res.message);
        const fields = Object.keys(res.fieldErrors) as EnquiryField[];
        fields.forEach((field) => {
          const msg = res.fieldErrors[field];
          if (msg) setError(field, { type: "server", message: msg });
        });
        if (fields[0]) setFocus(fields[0]);
        setLiveMessage(res.message);
        trackEnquiryEvent("enquiry_error", {
          section: sectionName,
          course: validated.course,
          errorType: "validation_error",
        });
        return;
      }

      setStatus("error");
      setErrorMessage(res.message);
      setLiveMessage(res.message);
      trackEnquiryEvent("enquiry_error", {
        section: sectionName,
        course: validated.course,
        errorType: res.status,
      });
    } catch {
      const msg =
        "Something went wrong while sending your enquiry. Please try again.";
      setStatus("error");
      setErrorMessage(msg);
      setLiveMessage(msg);
      trackEnquiryEvent("enquiry_error", {
        section: sectionName,
        course: validated.course,
        errorType: "unexpected_error",
      });
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const onInvalidSubmit = (formErrors: Record<string, unknown>) => {
    const fieldOrder: FieldPath<EnquiryFormInput>[] = [
      "fullName",
      "mobile",
      "email",
      "course",
      "consent",
    ];
    const firstInvalid = fieldOrder.find((field) => Boolean(formErrors[field]));
    if (firstInvalid) {
      setFocus(firstInvalid);
    }
    setLiveMessage("Please fix the highlighted form errors and try again.");
    trackEnquiryEvent("enquiry_error", {
      section: sectionName,
      course: watchedCourse || resolvedDefaultCourse || undefined,
      errorType: "client_validation",
    });
  };

  const handleContinueBrowsing = () => {
    if (isModal && onClose) {
      onClose();
      return;
    }
    const programsSection = document.getElementById("programs");
    if (programsSection) {
      programsSection.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const overviewSection = document.getElementById("overview");
    if (overviewSection) {
      overviewSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      id={id}
      ref={formContainerRef}
      className={
        isModal
          ? "w-full max-w-full min-w-0"
          : "w-full max-w-full min-w-0 bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-5 sm:p-6 lg:p-7 shadow-[0_8px_30px_rgba(15,23,42,0.08)] relative"
      }
    >
      {!isModal && (
        <div
          aria-hidden="true"
          className="absolute top-0 left-6 right-6 h-1 bg-[var(--primary)] rounded-t-[12px]"
        />
      )}

      {/* Accessible live region for screen readers */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveMessage}
      </div>

      {status === "success" ? (
        <div
          ref={successContainerRef}
          tabIndex={-1}
          className="outline-none py-4 text-center space-y-4 animate-step-enter"
        >
          <div className="w-12 h-12 mx-auto rounded-full bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg sm:text-xl font-bold text-[var(--heading)]">
              Thanks, we will contact you shortly
            </h3>
            <p className="text-sm text-[var(--text)] mx-auto">
              An academic advisor from Online Manipal will call you back soon.
            </p>
            {referenceId && (
              <p className="text-xs font-medium text-[var(--text)]">
                Reference: <span className="font-bold text-[var(--heading)]">{referenceId}</span>
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={handleContinueBrowsing}
            className="w-full"
          >
            {isModal ? "Close" : "Continue Browsing"}
          </Button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)}
          onFocus={handleFocusIn}
          className={isModal ? "space-y-2.5 sm:space-y-3.5" : "space-y-3.5"}
          aria-label="Course Enquiry Form"
        >
          {!isModal && (title || subtitle) && (
            <div className="mb-1">
              {title && (
                <h2 className="text-lg sm:text-xl font-bold text-[var(--heading)] tracking-tight">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-[var(--text)] leading-relaxed mt-1">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {status === "error" && errorMessage && (
            <div
              role="alert"
              className="rounded-[8px] border border-[var(--primary)] bg-[var(--tint)] p-3 flex items-start gap-2.5 text-xs text-[var(--heading)]"
            >
              <AlertCircle
                className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Unable to submit enquiry</p>
                <p className="text-[var(--text)] mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Hidden bot protection fields */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            {...register("website")}
          />
          <input type="hidden" name="startedAt" value={String(startedAt)} />

          {/* 1. Full Name */}
          <Input
            label="Full Name"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            required
            compact={isModal}
            error={errors.fullName?.message}
            {...register("fullName")}
          />

          {/* 2. Mobile Number */}
          <Input
            label="Mobile Number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            prefixText="+91"
            placeholder="10-digit mobile number"
            required
            compact={isModal}
            error={errors.mobile?.message}
            {...register("mobile")}
          />

          {/* 3. Email */}
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            compact={isModal}
            error={errors.email?.message}
            {...register("email")}
          />

          {/* 4. Course (Select) */}
          <Select
            label="Course"
            placeholder={lockCourse ? undefined : "Select a course"}
            options={courseOptions}
            required
            compact={isModal}
            aria-readonly={lockCourse || undefined}
            tabIndex={lockCourse ? -1 : undefined}
            onMouseDown={lockCourse ? (e) => e.preventDefault() : undefined}
            className={
              lockCourse
                ? "bg-[var(--bg-alt)] text-[var(--heading)] pointer-events-none"
                : undefined
            }
            error={errors.course?.message}
            {...register("course")}
          />

          {/* Consent checkbox */}
          <div className="space-y-1 pt-0.5">
            <label className="flex items-start gap-2.5 cursor-pointer select-none min-h-[36px]">
              <input
                type="checkbox"
                aria-invalid={!!errors.consent}
                aria-describedby={errors.consent ? consentErrorId : undefined}
                className="mt-0.5 h-5 w-5 min-w-[20px] min-h-[20px] rounded border border-[var(--border)] accent-[var(--primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                {...register("consent")}
              />
              <span className="text-xs text-[var(--text)] leading-snug">
                I agree to be contacted about this enquiry.{" "}
                <Link
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--heading)] underline decoration-[var(--primary)] hover:text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)] rounded-[2px]"
                >
                  Privacy Policy
                </Link>
              </span>
            </label>
            {errors.consent?.message && (
              <p
                id={consentErrorId}
                className="text-xs font-medium text-[var(--primary)]"
              >
                {errors.consent.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={status === "loading"}
            className="w-full"
          >
            Request a Call Back
          </Button>
        </form>
      )}
    </div>
  );
}
