"use client";

import * as React from "react";
import Link from "next/link";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  admissionSchema,
  step1ContactSchema,
  step2AcademicSchema,
  step3LocationConsentSchema,
  normalizeIndianMobile,
  type AdmissionFormValues,
} from "@/lib/validation/admission";
import {
  sendOtp,
  verifyOtp,
  submitApplication,
  saveDraft,
} from "@/lib/api/admissions";
import {
  INDIAN_STATES_AND_UTS,
  HIGHEST_QUALIFICATIONS,
  PASSING_YEARS,
  PREFERRED_CONTACT_TIMES,
  ADMISSION_DRAFT_KEY,
  trackAdmissionEvent,
} from "@/lib/data/india-states";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { AdmissionStepper } from "./AdmissionStepper";
import { OtpInput } from "./OtpInput";
import {
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ArrowLeft,
  ArrowRight,
  Info,
  ShieldCheck,
  Edit3,
} from "lucide-react";

const STEP_HEADING_TITLES: Record<number, string> = {
  1: "Contact Details & Verification",
  2: "Academic Profile",
  3: "Location & Consent",
  4: "Application Confirmed",
};

const admissionFieldsSchema = step1ContactSchema
  .merge(step2AcademicSchema)
  .merge(step3LocationConsentSchema)
  .extend({ website: admissionSchema.shape.website });

const admissionFormResolver = zodResolver(admissionFieldsSchema) as any;

const FIELD_LABELS: Record<string, string> = {
  fullName: "Full Name",
  mobile: "Mobile Number",
  email: "Email Address",
  program: "Program of Interest",
  specialisation: "Specialisation",
  highestQualification: "Highest Qualification",
  yearOfPassing: "Year of Passing",
  percentage: "Percentage / Aggregate Marks",
  state: "State / Union Territory",
  city: "City",
  preferredContactTime: "Preferred Contact Time",
  consent: "Consent & Privacy Policy Agreement",
};

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idemp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface ApplyProgramSummary {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  level: string;
  eligibilityText: string;
  specialisations: string[];
}

export function AdmissionFlow({
  programs,
}: {
  programs: ApplyProgramSummary[];
}) {
  const [currentStep, setCurrentStep] = React.useState<number>(1);
  const [liveAnnouncement, setLiveAnnouncement] = React.useState<string>("");
  const [hasInteractedStep, setHasInteractedStep] = React.useState<boolean>(false);

  // OTP state (never persisted as verified or stored in sessionStorage)
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState("");
  const [otpVerified, setOtpVerified] = React.useState(false);
  const [otpSending, setOtpSending] = React.useState(false);
  const [otpVerifying, setOtpVerifying] = React.useState(false);
  const [otpError, setOtpError] = React.useState<string | null>(null);
  const [otpInfo, setOtpInfo] = React.useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = React.useState<number>(0);

  // Submission state
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = React.useState<string>("");
  const [copiedRef, setCopiedRef] = React.useState(false);
  const [keyboardOffset, setKeyboardOffset] = React.useState<number>(0);

  const formStartedAtRef = React.useRef<number>(Date.now());
  const isSubmittingRef = React.useRef<boolean>(false);
  const idempotencyKeyRef = React.useRef<string>(generateIdempotencyKey());
  const stepHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const errorSummaryRef = React.useRef<HTMLDivElement>(null);
  const blurTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const otpAttemptRef = React.useRef<number>(0);
  const mobileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Resolve initial program slug or id from ?program= query param
  const resolveProgramSlug = React.useCallback((raw: string): string => {
    if (!raw) return "";
    const match = programs.find(
      (p) => p.slug === raw || p.id === raw
    );
    return match ? match.slug : "";
  }, [programs]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    setFocus,
    trigger,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<AdmissionFormValues>({
    mode: "onTouched",
    reValidateMode: "onChange",
    resolver: admissionFormResolver,
    defaultValues: {
      fullName: "",
      mobile: "",
      email: "",
      program: "",
      specialisation: "",
      highestQualification: "",
      yearOfPassing: undefined as unknown as number,
      percentage: undefined as unknown as number,
      state: "",
      city: "",
      preferredContactTime: "Morning",
      consent: false,
      website: "",
    },
  });

  const watchedProgramSlug = watch("program");
  const watchedMobile = watch("mobile");
  const watchedPercentage = watch("percentage");

  const selectedProgramObj = React.useMemo(() => {
    return programs.find((p) => p.slug === watchedProgramSlug);
  }, [programs, watchedProgramSlug]);

  // Specialisation options dynamically derived from selected program
  const specialisationOptions = React.useMemo(() => {
    if (!selectedProgramObj) return [];
    return selectedProgramObj.specialisations.map((title) => ({
      value: title,
      label: title,
    }));
  }, [selectedProgramObj]);

  // Ensure specialisation stays valid when program changes
  React.useEffect(() => {
    const currentSpec = getValues("specialisation");
    if (
      currentSpec &&
      specialisationOptions.length > 0 &&
      !specialisationOptions.some((o) => o.value === currentSpec)
    ) {
      setValue("specialisation", "");
    }
  }, [specialisationOptions, getValues, setValue]);

  // Track apply_started once on mount & restore sessionStorage draft + query params
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlProgram = urlParams.get("program") || "";
    const urlStepStr = urlParams.get("step");
    const urlStep = Number(urlStepStr || "1");
    const urlResolvedProgram = resolveProgramSlug(urlProgram);

    if (urlResolvedProgram) {
      setValue("program", urlResolvedProgram);
    }

    trackAdmissionEvent("apply_started", {
      programSlug: urlResolvedProgram || undefined,
    });

    try {
      const rawDraft = window.sessionStorage.getItem(ADMISSION_DRAFT_KEY);
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft);
        if (parsed.fullName) setValue("fullName", parsed.fullName);
        if (parsed.mobile) setValue("mobile", parsed.mobile);
        if (parsed.email) setValue("email", parsed.email);

        // Query parameter overrides draft program if explicitly passed
        const resolvedProgram =
          urlResolvedProgram || resolveProgramSlug(parsed.program || "");
        if (resolvedProgram) {
          setValue("program", resolvedProgram);
        }
        if (parsed.specialisation) setValue("specialisation", parsed.specialisation);
        if (parsed.highestQualification)
          setValue("highestQualification", parsed.highestQualification);
        if (parsed.yearOfPassing) setValue("yearOfPassing", parsed.yearOfPassing);
        if (parsed.percentage !== undefined && parsed.percentage !== "")
          setValue("percentage", parsed.percentage);
        if (parsed.state) setValue("state", parsed.state);
        if (parsed.city) setValue("city", parsed.city);
        if (parsed.preferredContactTime)
          setValue("preferredContactTime", parsed.preferredContactTime);
        if (typeof parsed.consent === "boolean") setValue("consent", parsed.consent);

        // Restore step safely (between 1 and 3; verified state is NEVER restored)
        const restoredStep = urlStepStr
          ? Math.min(3, Math.max(1, urlStep))
          : Math.min(3, Math.max(1, Number(parsed.step || 1)));

        if (restoredStep > 1) {
          setCurrentStep(restoredStep);
        }
      } else if (Number.isInteger(urlStep) && urlStep > 1 && urlStep <= 3) {
        setCurrentStep(urlStep);
      }
    } catch {
      // Ignore storage access errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save draft to sessionStorage + mock draft endpoint (never saves OTP or verified status)
  const persistDraftToStorage = React.useCallback(
    (stepOverride?: number) => {
      const targetStep = stepOverride ?? currentStep;
      if (targetStep >= 4) return;
      try {
        const vals = getValues();
        const draftToSave = {
          step: targetStep,
          fullName: vals.fullName,
          mobile: vals.mobile,
          email: vals.email,
          program: vals.program,
          specialisation: vals.specialisation,
          highestQualification: vals.highestQualification,
          yearOfPassing: vals.yearOfPassing,
          percentage: vals.percentage,
          state: vals.state,
          city: vals.city,
          preferredContactTime: vals.preferredContactTime,
          consent: vals.consent,
        };
        window.sessionStorage.setItem(
          ADMISSION_DRAFT_KEY,
          JSON.stringify(draftToSave)
        );
        void saveDraft(draftToSave);
      } catch {
        // Ignore storage quota errors
      }
    },
    [currentStep, getValues]
  );

  const scheduleBlurSave = React.useCallback(() => {
    if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    blurTimerRef.current = setTimeout(() => {
      persistDraftToStorage();
    }, 500);
  }, [persistDraftToStorage]);

  // 30-second OTP resend countdown timer
  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // beforeunload prompt ONLY when there is unsaved progress past Step 1 and before completion
  React.useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (currentStep > 1 && currentStep < 4) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [currentStep]);

  // Browser back / forward step synchronization via ?step=
  React.useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const stepParam = Number(params.get("step") || "1");
      if (stepParam >= 1 && stepParam <= 4 && currentStep < 4) {
        setCurrentStep(stepParam);
        setHasInteractedStep(true);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [currentStep]);

  // Focus step heading and announce step changes via aria-live
  React.useEffect(() => {
    setLiveAnnouncement(
      `Step ${currentStep} of 4: ${STEP_HEADING_TITLES[currentStep] || ""}`
    );
    if (hasInteractedStep) {
      setTimeout(() => {
        stepHeadingRef.current?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 60);
    }
  }, [currentStep, hasInteractedStep]);

  // visualViewport keyboard offset tracking so sticky mobile bar stays above on-screen keyboard
  React.useEffect(() => {
    const updateOffset = () => {
      const vv = window.visualViewport;
      if (!vv) {
        setKeyboardOffset(0);
        return;
      }
      const diff = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
      setKeyboardOffset(diff > 40 ? diff : 0);
    };

    updateOffset();
    window.visualViewport?.addEventListener("resize", updateOffset);
    window.visualViewport?.addEventListener("scroll", updateOffset);
    return () => {
      window.visualViewport?.removeEventListener("resize", updateOffset);
      window.visualViewport?.removeEventListener("scroll", updateOffset);
    };
  }, []);

  const navigateToStep = React.useCallback(
    (nextStep: number, pushHistory = true) => {
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
      setHasInteractedStep(true);
      setCurrentStep(nextStep);
      if (nextStep >= 4) {
        try {
          window.sessionStorage.removeItem(ADMISSION_DRAFT_KEY);
        } catch {
          // Ignore
        }
      } else {
        persistDraftToStorage(nextStep);
      }

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("step", String(nextStep));
        if (pushHistory) {
          window.history.pushState({ step: nextStep }, "", url.toString());
        } else {
          window.history.replaceState({ step: nextStep }, "", url.toString());
        }
      }
    },
    [persistDraftToStorage]
  );

  // Send or Resend OTP
  const handleSendOtp = async () => {
    setOtpError(null);
    setOtpInfo(null);

    const contactValid = await trigger(["fullName", "mobile", "email"]);
    if (!contactValid) {
      focusFirstStepError(["fullName", "mobile", "email"]);
      return;
    }

    const normalized = normalizeIndianMobile(getValues("mobile"));
    setOtpSending(true);
    try {
      const res = await sendOtp(normalized);
      if (res.status === "success") {
        otpAttemptRef.current += 1;
        setOtpSent(true);
        setOtpVerified(false);
        setOtpCode("");
        setResendCooldown(res.data.resendCooldownSeconds);
        setOtpInfo(
          `OTP sent to +91 ${normalized}. Remaining requests in window: ${res.data.attemptsRemaining}. (Demo code: 123456)`
        );
        trackAdmissionEvent("otp_sent", {
          attemptNumber: otpAttemptRef.current,
        });
        setTimeout(() => {
          document.getElementById("otp-digit-0")?.focus();
        }, 50);
      } else if (res.status === "rate_limited") {
        setOtpError(
          `${res.message} Wait ${res.retryAfterSeconds}s before requesting another OTP.`
        );
        trackAdmissionEvent("apply_error", {
          errorType: "rate_limited",
          step: 1,
        });
      } else if (res.status === "validation_error") {
        const msg = res.fieldErrors.mobile || res.message;
        setOtpError(msg);
        setError("mobile", { message: msg });
        trackAdmissionEvent("apply_error", {
          errorType: "validation_error",
          step: 1,
        });
      } else {
        setOtpError(res.message);
        trackAdmissionEvent("apply_error", {
          errorType: "server_error",
          step: 1,
        });
      }
    } finally {
      setOtpSending(false);
    }
  };

  // Verify 6-digit OTP
  const handleVerifyOtp = async (explicitCode?: string) => {
    const codeToCheck = (explicitCode ?? otpCode).trim();
    if (codeToCheck.length !== 6) {
      setOtpError("Please enter all 6 digits of the verification code.");
      return;
    }

    setOtpError(null);
    setOtpVerifying(true);
    try {
      const normalized = normalizeIndianMobile(getValues("mobile"));
      const res = await verifyOtp(normalized, codeToCheck);

      if (res.status === "success" && res.data.verified) {
        setOtpVerified(true);
        setOtpInfo("Mobile number verified successfully.");
        trackAdmissionEvent("otp_verified", { step: 1 });
      } else if (res.status === "validation_error") {
        setOtpVerified(false);
        const msg = res.fieldErrors.otp || res.message;
        setOtpError(msg);
        trackAdmissionEvent("apply_error", {
          errorType: msg.toLowerCase().includes("expired")
            ? "expired_otp"
            : "wrong_otp",
          step: 1,
        });
      } else if (res.status === "rate_limited" || res.status === "server_error") {
        setOtpVerified(false);
        setOtpError(res.message);
        trackAdmissionEvent("apply_error", {
          errorType: res.status,
          step: 1,
        });
      } else {
        setOtpVerified(false);
        setOtpError("Unable to verify OTP. Please try again.");
      }
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleChangeNumber = () => {
    setOtpSent(false);
    setOtpVerified(false);
    setOtpCode("");
    setOtpError(null);
    setOtpInfo(null);
    setResendCooldown(0);
    setTimeout(() => {
      mobileInputRef.current?.focus();
    }, 40);
  };

  const focusFirstStepError = (stepFields: FieldPath<AdmissionFormValues>[]) => {
    for (const field of stepFields) {
      if (errors[field]) {
        setFocus(field);
        return;
      }
    }
    setTimeout(() => {
      errorSummaryRef.current?.focus();
    }, 50);
  };

  const handleContinue = async () => {
    setSubmitError(null);

    if (currentStep === 1) {
      const valid = await trigger(["fullName", "mobile", "email"]);
      if (!valid) {
        focusFirstStepError(["fullName", "mobile", "email"]);
        trackAdmissionEvent("apply_error", {
          errorType: "step1_validation",
          step: 1,
        });
        return;
      }
      if (!otpVerified) {
        setOtpError("Please verify your mobile number via OTP to continue.");
        document.getElementById("otp-digit-0")?.focus();
        return;
      }
      trackAdmissionEvent("step_completed", { step: 1 });
      navigateToStep(2);
      return;
    }

    if (currentStep === 2) {
      const fields: FieldPath<AdmissionFormValues>[] = [
        "program",
        "specialisation",
        "highestQualification",
        "yearOfPassing",
        "percentage",
      ];
      const valid = await trigger(fields);
      if (!valid) {
        focusFirstStepError(fields);
        trackAdmissionEvent("apply_error", {
          errorType: "step2_validation",
          step: 2,
        });
        return;
      }
      trackAdmissionEvent("step_completed", { step: 2 });
      navigateToStep(3);
    }
  };

  const onFinalSubmit = async (values: AdmissionFormValues) => {
    if (isSubmittingRef.current) return;
    setSubmitError(null);

    if (!otpVerified) {
      setSubmitError(
        "Your session was reloaded without OTP verification. Please re-verify your mobile number on Step 1 before final submission."
      );
      setOtpError("Please verify your mobile number to complete submission.");
      trackAdmissionEvent("apply_error", {
        errorType: "otp_unverified_on_submit",
        step: 3,
      });
      return;
    }

    isSubmittingRef.current = true;
    const key = idempotencyKeyRef.current;

    try {
      const timeToCompleteMs = Date.now() - formStartedAtRef.current;
      const res = await submitApplication({
        ...values,
        mobile: normalizeIndianMobile(values.mobile),
        email: values.email.trim().toLowerCase(),
        otpVerified: true,
        idempotencyKey: key,
        timeToCompleteMs,
        website: values.website || "",
      });

      if (res.status === "success") {
        setReferenceNumber(res.data.referenceNumber);
        try {
          window.sessionStorage.removeItem(ADMISSION_DRAFT_KEY);
        } catch {
          // Ignore
        }
        trackAdmissionEvent("step_completed", { step: 3 });
        trackAdmissionEvent("apply_submitted", {
          programSlug: values.program,
          timeToCompleteMs,
        });
        navigateToStep(4);
      } else if (res.status === "validation_error") {
        // Map server-side field errors back onto RHF fields
        const keys = Object.keys(res.fieldErrors);
        keys.forEach((fieldKey) => {
          setError(fieldKey as FieldPath<AdmissionFormValues>, {
            message: res.fieldErrors[fieldKey],
          });
        });
        setSubmitError(res.message);
        trackAdmissionEvent("apply_error", {
          errorType: "server_validation",
          step: 3,
        });
        // Rotate idempotency key for next fixed attempt
        idempotencyKeyRef.current = generateIdempotencyKey();
      } else {
        setSubmitError(res.message);
        trackAdmissionEvent("apply_error", {
          errorType: res.status,
          step: 3,
        });
      }
    } catch {
      setSubmitError(
        "Network error while submitting your application. Your entered details have been saved — please check your connection and try again."
      );
      trackAdmissionEvent("apply_error", {
        errorType: "network_exception",
        step: 3,
      });
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const onInvalidSubmit = () => {
    const fields: FieldPath<AdmissionFormValues>[] = [
      "state",
      "city",
      "preferredContactTime",
      "consent",
    ];
    focusFirstStepError(fields);
    trackAdmissionEvent("apply_error", {
      errorType: "step3_validation",
      step: 3,
    });
  };

  // Current step active errors for Error Summary alert
  const currentStepErrorEntries = React.useMemo(() => {
    const stepFieldsMap: Record<number, string[]> = {
      1: ["fullName", "mobile", "email"],
      2: [
        "program",
        "specialisation",
        "highestQualification",
        "yearOfPassing",
        "percentage",
      ],
      3: ["state", "city", "preferredContactTime", "consent"],
    };
    const allowed = stepFieldsMap[currentStep] || [];
    return allowed
      .filter((key) => Boolean(errors[key as keyof AdmissionFormValues]))
      .map((key) => ({
        field: key,
        label: FIELD_LABELS[key] || key,
        message: String(
          errors[key as keyof AdmissionFormValues]?.message || "Invalid value"
        ),
      }));
  }, [currentStep, errors]);

  // Program options for Step 2 Select
  const programOptions = React.useMemo(() => {
    return programs.map((p) => ({
      value: p.slug,
      label: `${p.name}`,
    }));
  }, [programs]);

  // Determine percentage threshold notice (non-blocking)
  const numericPct =
    typeof watchedPercentage === "number"
      ? watchedPercentage
      : Number(watchedPercentage);
  const expectedMinPct =
    selectedProgramObj?.level === "bachelors" ? 45 : 50;
  const showLowPercentageNotice =
    !Number.isNaN(numericPct) &&
    watchedPercentage !== undefined &&
    String(watchedPercentage).trim() !== "" &&
    numericPct >= 0 &&
    numericPct < expectedMinPct;

  const mobileRegister = register("mobile", {
    onChange: () => {
      if (otpVerified || otpSent) {
        setOtpVerified(false);
        setOtpSent(false);
        setOtpCode("");
        setOtpInfo(null);
        setOtpError(null);
      }
    },
    onBlur: scheduleBlurSave,
  });

  const handleCopyReference = async () => {
    if (!referenceNumber) return;
    try {
      await navigator.clipboard.writeText(referenceNumber);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    } catch {
      setCopiedRef(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Screen reader live region announcing step switches */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Stepper Header */}
      <AdmissionStepper
        currentStep={currentStep}
        onSelectStep={(step) => navigateToStep(step)}
      />

      {/* Form Error Summary Alert */}
      {currentStepErrorEntries.length > 0 && currentStep < 4 && (
        <div
          ref={errorSummaryRef}
          role="alert"
          tabIndex={-1}
          className="mb-6 rounded-[12px] border border-[var(--primary)] bg-[var(--tint)] p-4 sm:p-5 outline-none"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 text-[var(--primary)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-bold text-[var(--heading)]">
                Please fix the following {currentStepErrorEntries.length} error
                {currentStepErrorEntries.length > 1 ? "s" : ""} before continuing:
              </h3>
              <ul className="mt-2 space-y-1 text-xs">
                {currentStepErrorEntries.map((err) => (
                  <li key={err.field}>
                    <button
                      type="button"
                      onClick={() =>
                        setFocus(err.field as FieldPath<AdmissionFormValues>)
                      }
                      className="text-left font-semibold text-[var(--primary)] underline hover:opacity-80 cursor-pointer"
                    >
                      {err.label}: {err.message}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Server / Offline Retry Alert */}
      {submitError && (
        <div
          role="alert"
          className="mb-6 rounded-[12px] border border-[var(--primary)] bg-[var(--tint)] p-4 flex items-start gap-3"
        >
          <AlertCircle
            className="w-5 h-5 text-[var(--primary)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm text-[var(--heading)]">
            <p className="font-bold">Submission Issue</p>
            <p className="text-xs text-[var(--text)] mt-1">{submitError}</p>
            {!otpVerified && currentStep === 3 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigateToStep(1)}
                className="mt-3"
              >
                Go to Step 1 to Verify OTP
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Main Step Card */}
      <form
        noValidate
        onSubmit={handleSubmit(onFinalSubmit, onInvalidSubmit)}
        className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-6 sm:p-8 shadow-sm pb-8"
      >
        {/* Hidden honeypot field */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          {...register("website")}
        />

        {/* STEP 1: Contact & OTP Verification */}
        {currentStep === 1 && (
          <div
            key="step-1"
            className={`space-y-6 ${hasInteractedStep ? "animate-step-enter" : ""}`}
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] block mb-1">
                Step 1 of 4
              </span>
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="h2 text-[var(--heading)] outline-none"
              >
                {STEP_HEADING_TITLES[1]}
              </h2>
              <p className="text-sm text-[var(--text)] mt-1">
                Enter your contact information and verify your mobile number via one-time passcode.
              </p>
            </div>

            <div className="space-y-4">
              <Input
                label="Full Name"
                placeholder="Enter your full name as on academic records"
                autoComplete="name"
                required
                helperText="Letters, spaces, dots, and hyphens only (2–80 characters)."
                error={errors.fullName?.message}
                {...register("fullName", { onBlur: scheduleBlurSave })}
              />

              <div className="space-y-2">
                <Input
                  label="Mobile Number"
                  placeholder="10-digit mobile number"
                  prefixText="+91"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={14}
                  required
                  disabled={otpVerified}
                  helperText="Enter 10 digits starting with 6–9 (+91 prefix is automatically stripped)."
                  error={errors.mobile?.message}
                  name={mobileRegister.name}
                  onChange={mobileRegister.onChange}
                  onBlur={mobileRegister.onBlur}
                  ref={(el) => {
                    mobileRegister.ref(el);
                    mobileInputRef.current = el;
                  }}
                />

                {otpVerified && (
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-[8px] bg-[var(--bg-alt)] border border-[var(--border)]">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--heading)]">
                      <CheckCircle2
                        className="w-4 h-4 text-green-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Mobile number verified (+91 {normalizeIndianMobile(watchedMobile || "")})</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleChangeNumber}
                      className="text-xs font-semibold text-[var(--link)] hover:underline cursor-pointer min-h-[36px] px-2"
                    >
                      Change number
                    </button>
                  </div>
                )}
              </div>

              <Input
                label="Email Address"
                placeholder="name@example.com"
                type="email"
                autoComplete="email"
                required
                helperText="Application reference & admissions updates will be sent here."
                error={errors.email?.message}
                {...register("email", { onBlur: scheduleBlurSave })}
              />
            </div>

            {/* OTP Verification Panel */}
            {!otpVerified && (
              <div className="p-4 sm:p-5 rounded-[12px] bg-[var(--bg-alt)] border border-[var(--border)] space-y-4">
                {!otpSent ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-[var(--heading)]">
                        Verify Mobile Number
                      </div>
                      <p className="text-xs text-[var(--text)] mt-0.5">
                        We will send a 6-digit verification code (demo mode accepts 123456).
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      isLoading={otpSending}
                      onClick={handleSendOtp}
                      className="shrink-0 w-full sm:w-auto min-h-[48px]"
                    >
                      {otpSending ? "Sending OTP..." : "Send OTP"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[var(--heading)]">
                          Enter 6-Digit OTP
                        </div>
                        <p className="text-xs text-[var(--text)] mt-0.5">
                          Sent to +91 {normalizeIndianMobile(watchedMobile || "")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleChangeNumber}
                        className="text-xs font-semibold text-[var(--link)] hover:underline cursor-pointer min-h-[44px] px-2"
                      >
                        Change number
                      </button>
                    </div>

                    <OtpInput
                      value={otpCode}
                      onChange={(code) => {
                        setOtpCode(code);
                        if (otpError) setOtpError(null);
                      }}
                      error={otpError || undefined}
                      disabled={otpVerifying}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <Button
                        type="button"
                        variant="primary"
                        size="md"
                        isLoading={otpVerifying}
                        disabled={otpCode.length !== 6}
                        onClick={() => handleVerifyOtp()}
                        className="min-h-[44px]"
                      >
                        {otpVerifying ? "Verifying..." : "Verify OTP"}
                      </Button>

                      <div className="text-xs">
                        {resendCooldown > 0 ? (
                          <span className="text-[var(--text)] font-medium tabular-nums">
                            Resend OTP in {resendCooldown}s
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={otpSending}
                            onClick={handleSendOtp}
                            className="font-semibold text-[var(--link)] hover:underline cursor-pointer min-h-[44px] px-2 disabled:opacity-50"
                          >
                            {otpSending ? "Sending..." : "Resend OTP"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {otpInfo && !otpError && (
                  <p className="text-xs font-medium text-[var(--heading)] flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-[var(--primary)] shrink-0" aria-hidden="true" />
                    <span>{otpInfo}</span>
                  </p>
                )}

                {otpError && (
                  <p role="alert" className="text-xs font-semibold text-[var(--primary)] flex items-start gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{otpError}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Academic Profile */}
        {currentStep === 2 && (
          <div key="step-2" className="space-y-6 animate-step-enter">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] block mb-1">
                Step 2 of 4
              </span>
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="h2 text-[var(--heading)] outline-none"
              >
                {STEP_HEADING_TITLES[2]}
              </h2>
              <p className="text-sm text-[var(--text)] mt-1">
                Select your target degree, specialization, and prior academic qualification details.
              </p>
            </div>

            <div className="space-y-4">
              <Select
                label="Program of Interest"
                placeholder="Choose an online degree or certificate"
                options={programOptions}
                required
                helperText={
                  selectedProgramObj
                    ? `Eligibility: ${selectedProgramObj.eligibilityText} (Standard target: ${expectedMinPct}% aggregate marks — subject to confirmation)`
                    : "Select a program to view eligibility rules and specialisations."
                }
                error={errors.program?.message}
                {...register("program", { onBlur: scheduleBlurSave })}
              />

              <Select
                label="Preferred Specialisation"
                placeholder={
                  selectedProgramObj
                    ? "Choose a specialisation"
                    : "Select a program first"
                }
                options={specialisationOptions}
                disabled={!selectedProgramObj || specialisationOptions.length === 0}
                required
                helperText="Options update dynamically based on your selected degree."
                error={errors.specialisation?.message}
                {...register("specialisation", { onBlur: scheduleBlurSave })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Highest Qualification"
                  placeholder="Select qualification"
                  options={HIGHEST_QUALIFICATIONS}
                  required
                  error={errors.highestQualification?.message}
                  {...register("highestQualification", { onBlur: scheduleBlurSave })}
                />

                <Select
                  label="Year of Passing"
                  placeholder="Select year"
                  options={PASSING_YEARS}
                  required
                  error={errors.yearOfPassing?.message}
                  {...register("yearOfPassing", { onBlur: scheduleBlurSave })}
                />
              </div>

              <div className="space-y-2">
                <Input
                  label="Percentage / Aggregate Marks (%)"
                  placeholder="e.g., 72.5"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="0.1"
                  required
                  helperText={`Enter a number from 0 to 100. Recommended minimum for ${
                    selectedProgramObj?.shortName || "this program"
                  }: ${expectedMinPct}% (placeholder rule).`}
                  error={errors.percentage?.message}
                  {...register("percentage", { onBlur: scheduleBlurSave })}
                />

                {showLowPercentageNotice && (
                  <div
                    role="status"
                    className="p-3 rounded-[8px] bg-[var(--tint)] border border-[var(--border)] text-xs text-[var(--heading)] flex items-start gap-2"
                  >
                    <Info
                      className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Note: Your entered percentage ({numericPct}%) is below the typical {expectedMinPct}% eligibility guideline. You can still proceed and submit for admissions committee review.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Location & Consent */}
        {currentStep === 3 && (
          <div key="step-3" className="space-y-6 animate-step-enter">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] block mb-1">
                Step 3 of 4
              </span>
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="h2 text-[var(--heading)] outline-none"
              >
                {STEP_HEADING_TITLES[3]}
              </h2>
              <p className="text-sm text-[var(--text)] mt-1">
                Tell us your location, preferred counseling window, and review your entries before submitting.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="State / Union Territory"
                placeholder="Select your state"
                options={INDIAN_STATES_AND_UTS}
                autoComplete="address-level1"
                required
                error={errors.state?.message}
                {...register("state", { onBlur: scheduleBlurSave })}
              />

              <Input
                label="City"
                placeholder="Enter your city"
                autoComplete="address-level2"
                required
                error={errors.city?.message}
                {...register("city", { onBlur: scheduleBlurSave })}
              />
            </div>

            {/* Preferred Contact Time Radio Cards */}
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-[var(--heading)] mb-1">
                Preferred Contact Time <span className="text-[var(--primary)]">*</span>
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PREFERRED_CONTACT_TIMES.map((slot) => {
                  const isSelected = watch("preferredContactTime") === slot.value;
                  return (
                    <label
                      key={slot.value}
                      className={`min-h-[56px] p-3.5 rounded-[8px] border cursor-pointer flex items-start gap-2.5 transition-colors ${
                        isSelected
                          ? "border-[var(--primary)] bg-[var(--tint)]"
                          : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        value={slot.value}
                        className="mt-1 w-4 h-4 accent-[var(--primary)]"
                        {...register("preferredContactTime", {
                          onBlur: scheduleBlurSave,
                        })}
                      />
                      <div>
                        <span className="text-sm font-bold text-[var(--heading)] block">
                          {slot.label}
                        </span>
                        <span className="text-[11px] text-[var(--text)] block">
                          {slot.window}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
              {errors.preferredContactTime && (
                <p className="text-xs font-medium text-[var(--primary)]">
                  {errors.preferredContactTime.message}
                </p>
              )}
            </fieldset>

            {/* Review Summary Card */}
            <div className="rounded-[12px] bg-[var(--bg-alt)] border border-[var(--border)] p-5 space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                Application Summary
              </div>

              {/* Contact Group */}
              <div className="pb-3 border-b border-[var(--border)] flex items-start justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-[var(--heading)]">
                    Contact Details
                  </div>
                  <div className="text-[var(--text)]">
                    {getValues("fullName") || "—"} &bull; +91{" "}
                    {normalizeIndianMobile(getValues("mobile") || "")} &bull;{" "}
                    {getValues("email") || "—"}
                  </div>
                  <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--heading)]">
                    {otpVerified ? (
                      <>
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-green-600"
                          aria-hidden="true"
                        />
                        <span>OTP Verified</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle
                          className="w-3.5 h-3.5 text-[var(--primary)]"
                          aria-hidden="true"
                        />
                        <span className="text-[var(--primary)]">
                          OTP Verification Required
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigateToStep(1)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--link)] hover:underline min-h-[36px] px-2 cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              </div>

              {/* Academic Group */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-[var(--heading)]">
                    Academic Profile
                  </div>
                  <div className="text-[var(--text)]">
                    {selectedProgramObj?.name || getValues("program") || "—"}
                  </div>
                  <div className="text-[var(--text)]">
                    {getValues("specialisation") || "—"} &bull;{" "}
                    {getValues("highestQualification") || "—"} (
                    {getValues("yearOfPassing") || "—"}) &bull;{" "}
                    {getValues("percentage") ?? "—"}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigateToStep(2)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--link)] hover:underline min-h-[36px] px-2 cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              </div>
            </div>

            {/* Consent Checkbox */}
            <div className="pt-1">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  aria-invalid={Boolean(errors.consent)}
                  className="mt-1 w-5 h-5 rounded border-[var(--border)] accent-[var(--primary)]"
                  {...register("consent", { onBlur: scheduleBlurSave })}
                />
                <span className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
                  I agree to the{" "}
                  <Link
                    href="/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--link)] underline hover:opacity-80"
                  >
                    Privacy Policy
                  </Link>{" "}
                  and authorize Online Manipal academic counselors to contact me via Phone, SMS, WhatsApp, or Email regarding admissions.
                </span>
              </label>
              {errors.consent && (
                <p className="text-xs font-medium text-[var(--primary)] mt-1.5">
                  {errors.consent.message}
                </p>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: Confirmation */}
        {currentStep === 4 && (
          <div
            key="step-4"
            role="status"
            aria-live="polite"
            className="space-y-8 py-4 animate-step-enter"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-[var(--tint)] flex items-center justify-center">
                <CheckCircle2
                  className="w-9 h-9 text-green-600"
                  aria-hidden="true"
                />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] block">
                Application Submitted
              </span>
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="h2 text-[var(--heading)] outline-none"
              >
                Thank You! We Received Your Application
              </h2>
              <p className="text-sm sm:text-base text-[var(--text)] mx-auto max-w-lg">
                Your online admissions inquiry for{" "}
                <strong className="text-[var(--heading)]">
                  {selectedProgramObj?.name || "your chosen program"}
                </strong>{" "}
                has been recorded.
              </p>

              {/* Reference Number Box with Copy Button */}
              <div className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-3 rounded-[10px] bg-[var(--bg-alt)] border border-[var(--border)] mt-2">
                <div className="text-left">
                  <span className="text-[11px] uppercase tracking-wider text-[var(--text)] block">
                    Reference Number
                  </span>
                  <span className="text-base sm:text-lg font-extrabold font-mono text-[var(--heading)] tracking-wide">
                    {referenceNumber}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyReference}
                  aria-label="Copy application reference number"
                  className="min-h-[44px]"
                >
                  {copiedRef ? (
                    <>
                      <Check className="w-4 h-4 mr-1.5 text-green-600" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-1.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* What Happens Next: 3 Steps */}
            <div className="bg-[var(--bg-alt)] rounded-[12px] border border-[var(--border)] p-6">
              <h3 className="h3 text-[var(--heading)] mb-4">
                What Happens Next
              </h3>
              <ol className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[var(--primary)] text-[var(--primary-contrast)] text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[var(--heading)]">
                      Counselor Verification Call
                    </div>
                    <p className="text-xs text-[var(--text)] mt-0.5">
                      An academic advisor will reach out during your chosen time slot to confirm eligibility and batch dates.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[var(--primary)] text-[var(--primary-contrast)] text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[var(--heading)]">
                      Academic Document Review
                    </div>
                    <p className="text-xs text-[var(--text)] mt-0.5">
                      Upload scanned transcripts and photo identification securely on the enrollment portal.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[var(--primary)] text-[var(--primary-contrast)] text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[var(--heading)]">
                      Fee Payment &amp; LMS Activation
                    </div>
                    <p className="text-xs text-[var(--text)] mt-0.5">
                      Complete your tuition payment or EMI setup to unlock your Online Manipal student portal.
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/"
                className="w-full sm:w-auto min-h-[48px] px-6 rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] font-semibold text-sm inline-flex items-center justify-center hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                Back to home
              </Link>
              <Link
                href="/programs"
                className="w-full sm:w-auto min-h-[48px] px-6 rounded-[8px] border border-[var(--border)] text-[var(--heading)] font-semibold text-sm inline-flex items-center justify-center hover:bg-[var(--bg-alt)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
              >
                Explore other programs
              </Link>
            </div>
          </div>
        )}

        {/* Desktop Footer Action Controls inside Form Card (Steps 1 to 3) */}
        {currentStep < 4 && (
          <div className="hidden md:flex items-center justify-between gap-4 pt-6 mt-8 border-t border-[var(--border)]">
            {currentStep > 1 ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => navigateToStep(currentStep - 1)}
                className="inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back</span>
              </Button>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-xs text-[var(--text)]">
                <ShieldCheck className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                <span>256-bit secured draft auto-saved locally</span>
              </div>
            )}

            {currentStep < 3 ? (
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={currentStep === 1 && !otpVerified}
                onClick={handleContinue}
                className="inline-flex items-center gap-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                disabled={isSubmitting}
                className="min-w-[200px]"
              >
                {isSubmitting ? "Submitting Application..." : "Submit Application"}
              </Button>
            )}
          </div>
        )}

        {/* Mobile Sticky Bottom Action Bar (Steps 1 to 3) */}
        {currentStep < 4 && (
          <div
            style={{ bottom: `${keyboardOffset}px` }}
            className="md:hidden fixed inset-x-0 z-30 bg-[var(--card)] border-t border-[var(--border)] shadow-[0_-4px_20px_rgba(15,23,42,0.08)] px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center gap-3 max-w-lg mx-auto">
              {currentStep > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => navigateToStep(currentStep - 1)}
                  className="min-h-[48px] px-4 shrink-0"
                >
                  Back
                </Button>
              )}
              {currentStep < 3 ? (
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={currentStep === 1 && !otpVerified}
                  onClick={handleContinue}
                  className="flex-1 min-h-[48px]"
                >
                  Continue
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  disabled={isSubmitting}
                  className="flex-1 min-h-[48px]"
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
