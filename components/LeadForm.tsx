"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import programsData from "@/data/programs.json";
import { Button } from "./ui/Button";
import {
  SharedContactFields,
  type SharedContactValues,
} from "./forms/SharedLeadFields";
import {
  heroLeadSchema,
  courseQuickApplySchema,
  fullNameSchema,
  mobileSchema,
  emailSchema,
  normalizeIndianMobile,
} from "@/lib/validation/admission";
import { ADMISSION_DRAFT_KEY } from "@/lib/data/india-states";
import { saveDraft } from "@/lib/api/admissions";
import { buildApplyUrl, trackApplyClick } from "@/lib/apply";
import { ArrowRight } from "lucide-react";

export interface LeadFormProps {
  initialProgram?: string;
  lockedProgramName?: string;
  lockedProgramSlug?: string;
  isProgramLocked?: boolean;
  isModal?: boolean;
  isCompact?: boolean;
  sectionName?: string;
}

export function LeadForm({
  initialProgram,
  lockedProgramName,
  lockedProgramSlug,
  isProgramLocked = false,
  isModal = false,
  isCompact = false,
  sectionName = "hero_form",
}: LeadFormProps = {}) {
  const router = useRouter();
  const isCourseCardMode = Boolean(isCompact || isProgramLocked || isModal);

  const [values, setValues] = React.useState<SharedContactValues>({
    fullName: "",
    mobile: "",
    email: "",
    consent: false,
  });
  const [selectedProgramSlug, setSelectedProgramSlug] = React.useState<string>(
    lockedProgramSlug || initialProgram || ""
  );
  const [errors, setErrors] = React.useState<Record<string, string | undefined>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Listen for hero program chip selection
  React.useEffect(() => {
    if (isProgramLocked) return;
    const handleProgramSelect = (e: CustomEvent<{ programValue: string }>) => {
      if (e.detail?.programValue) {
        const match = programsData.programs.find(
          (p) =>
            p.slug === e.detail.programValue || p.id === e.detail.programValue
        );
        setSelectedProgramSlug(match ? match.slug : e.detail.programValue);
      }
    };
    window.addEventListener("select-program" as any, handleProgramSelect as any);
    return () => {
      window.removeEventListener(
        "select-program" as any,
        handleProgramSelect as any
      );
    };
  }, [isProgramLocked]);

  const validateSingleField = (field: keyof SharedContactValues, val: string | boolean) => {
    let result;
    if (field === "fullName") result = fullNameSchema.safeParse(val);
    else if (field === "mobile") result = mobileSchema.safeParse(val);
    else if (field === "email" && isCourseCardMode) result = emailSchema.safeParse(val);
    else return;

    setErrors((prev) => ({
      ...prev,
      [field]: result.success ? undefined : result.error.issues[0]?.message,
    }));
  };

  const handleChangeField = (
    field: keyof SharedContactValues,
    value: string | boolean
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      validateSingleField(field, value);
    }
  };

  const handleBlurField = (field: keyof SharedContactValues) => {
    validateSingleField(field, values[field] ?? "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const schema = isCourseCardMode ? courseQuickApplySchema : heroLeadSchema;
    const payloadToValidate = isCourseCardMode
      ? {
          fullName: values.fullName,
          mobile: values.mobile,
          email: values.email || "",
          program: selectedProgramSlug || initialProgram || "",
          consent: Boolean(values.consent),
        }
      : {
          fullName: values.fullName,
          mobile: values.mobile,
        };

    const parsed = schema.safeParse(payloadToValidate);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "fullName");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const targetProgramSlug =
        lockedProgramSlug || selectedProgramSlug || undefined;
      const draft = {
        step: 1,
        fullName: parsed.data.fullName,
        mobile: normalizeIndianMobile(parsed.data.mobile),
        ...(isCourseCardMode && "email" in parsed.data
          ? {
              email: String((parsed.data as { email?: string }).email || ""),
              consent: Boolean((parsed.data as { consent?: boolean }).consent),
            }
          : {}),
        ...(targetProgramSlug ? { program: targetProgramSlug } : {}),
      };

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(ADMISSION_DRAFT_KEY, JSON.stringify(draft));
      }

      await saveDraft(draft);

      trackApplyClick({
        program: targetProgramSlug || "general",
        programSlug: targetProgramSlug,
        section: sectionName,
      });

      router.push(buildApplyUrl(targetProgramSlug));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      {...(!isModal && !isCompact ? { id: "lead-form" } : {})}
      className={`w-full max-w-full min-w-0 bg-[var(--card)] rounded-[12px] ${
        isModal
          ? ""
          : isCompact
          ? "border border-[var(--border)] p-5 shadow-[0_8px_30px_rgba(15,23,42,0.08)] relative"
          : "border border-[var(--border)] p-6 sm:p-7 md:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.08)] relative"
      }`}
    >
      {!isModal && (
        <div className="absolute top-0 left-6 right-6 h-1 bg-[var(--primary)] rounded-t-[12px]" />
      )}

      <form
        noValidate
        onSubmit={handleSubmit}
        className={`${isCompact ? "space-y-3" : "space-y-4"} w-full max-w-full min-w-0`}
        aria-label={
          isCourseCardMode
            ? "Program Quick Application Form"
            : "Admissions Quick Start Form"
        }
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2
              className={`${
                isCompact ? "text-lg" : "text-xl md:text-2xl"
              } font-bold text-[var(--heading)] tracking-tight`}
            >
              {isCourseCardMode ? "Apply for This Program" : "Start Your Application"}
            </h2>
            <span className="text-xs font-semibold text-[var(--primary)] bg-[var(--tint)] px-2 py-0.5 rounded-full whitespace-nowrap">
              Quick Step
            </span>
          </div>
          <p className="text-xs text-[var(--text)] leading-relaxed">
            {isCourseCardMode
              ? "Enter your details to continue into the verified admissions application."
              : "Enter your name and mobile number to continue with your Online Manipal application."}
          </p>
        </div>

        <SharedContactFields
          values={values}
          errors={errors}
          onChangeField={handleChangeField}
          onBlurField={handleBlurField}
          showEmail={isCourseCardMode}
          showConsent={isCourseCardMode}
          lockedProgramName={lockedProgramName}
        />

        <Button
          type="submit"
          size="lg"
          variant="primary"
          isLoading={isSubmitting}
          className="w-full mt-2 inline-flex items-center justify-center gap-2"
        >
          <span>
            {isSubmitting ? "Continuing..." : "Continue to Application"}
          </span>
          {!isSubmitting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </Button>

        <div className="flex items-center justify-between text-[11px] text-[var(--text)]/80 pt-1">
          <span>OTP verified &bull; 100% Privacy</span>
          <span className="text-[var(--primary)] font-semibold">
            UGC Validated
          </span>
        </div>
      </form>
    </div>
  );
}
