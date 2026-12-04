import * as z from "zod";

/**
 * Strips optional +91 country code, whitespace, and hyphens from Indian mobile strings.
 */
export function normalizeIndianMobile(raw: string): string {
  return raw
    .trim()
    .replace(/^\+91[\s-]?/, "")
    .replace(/[\s-]+/g, "");
}

export const indianMobileRegex = /^[6-9]\d{9}$/;
export const fullNameRegex = /^[a-zA-Z\s.-]+$/;

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Full name must be at least 2 characters")
  .max(80, "Full name must be 80 characters or fewer")
  .regex(
    fullNameRegex,
    "Full name may only contain letters, spaces, dots, and hyphens"
  );

export const mobileSchema = z
  .string()
  .transform(normalizeIndianMobile)
  .pipe(
    z
      .string()
      .regex(
        indianMobileRegex,
        "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9"
      )
  );

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email address is required")
  .email("Enter a valid email address (e.g., name@example.com)");

export const consentSchema = z
  .boolean()
  .refine((val) => val === true, {
    message: "You must agree to the privacy policy and consent terms to submit",
  });

export const percentageSchema = z.preprocess(
  (val) => {
    if (val === "" || val === null || val === undefined) return undefined;
    const parsed = typeof val === "number" ? val : Number(String(val).trim());
    return Number.isNaN(parsed) ? NaN : parsed;
  },
  z
    .number({
      message: "Please enter a valid percentage between 0 and 100",
    })
    .min(0, "Percentage cannot be less than 0")
    .max(100, "Percentage cannot exceed 100")
);

/**
 * Step 1: Contact & Verification
 */
export const step1ContactSchema = z.object({
  fullName: fullNameSchema,
  mobile: mobileSchema,
  email: emailSchema,
});

/**
 * Step 2: Academic Profile
 */
export const step2AcademicSchema = z.object({
  program: z.string().min(1, "Please select a program"),
  specialisation: z.string().min(1, "Please select a specialisation"),
  highestQualification: z.string().min(1, "Please select your highest qualification"),
  yearOfPassing: z.preprocess(
    (val) => {
      if (val === "" || val === null || val === undefined) return undefined;
      return Number(val);
    },
    z
      .number({ message: "Please select your year of passing" })
      .int("Year of passing must be a whole number")
      .min(1980, "Year of passing must be 1980 or later")
      .max(new Date().getFullYear() + 1, "Year of passing cannot be far in the future")
  ),
  percentage: percentageSchema,
});

/**
 * Step 3: Location & Consent
 */
export const step3LocationConsentSchema = z.object({
  state: z.string().min(1, "Please select your state or union territory"),
  city: z
    .string()
    .trim()
    .min(2, "Please enter your city (at least 2 characters)")
    .max(60, "City name must be 60 characters or fewer"),
  preferredContactTime: z.enum(["Morning", "Afternoon", "Evening"], {
    message: "Please select a preferred contact time",
  }),
  consent: consentSchema,
});

/**
 * Combined multi-step admission schema (reused by API / server in Phase 6).
 */
export const admissionSchema = step1ContactSchema
  .merge(step2AcademicSchema)
  .merge(step3LocationConsentSchema)
  .extend({
    website: z.string().max(0, "Invalid submission").optional().default(""),
    timeToCompleteMs: z.number().nonnegative().optional(),
    idempotencyKey: z.string().min(8).optional(),
    otpVerified: z.boolean().refine((v) => v === true, {
      message: "Mobile number verification via OTP is required",
    }),
  });

/**
 * Short 2-field hero lead capture schema built from shared field validators.
 */
export const heroLeadSchema = z.object({
  fullName: fullNameSchema,
  mobile: mobileSchema,
});

/**
 * Quick apply card schema (Course detail sticky card) built from shared validators.
 */
export const courseQuickApplySchema = z.object({
  fullName: fullNameSchema,
  mobile: mobileSchema,
  email: emailSchema,
  program: z.string().min(1, "Program selection is required"),
  consent: consentSchema,
});

/**
 * Brochure unlock schema built from shared field validators.
 */
export const brochureFormSchema = z.object({
  fullName: fullNameSchema,
  mobile: mobileSchema,
  email: emailSchema,
});

export type Step1ContactData = z.infer<typeof step1ContactSchema>;
export type Step2AcademicData = z.infer<typeof step2AcademicSchema>;
export type Step3LocationConsentData = z.infer<typeof step3LocationConsentSchema>;
export type AdmissionFormValues = Step1ContactData &
  Step2AcademicData &
  Step3LocationConsentData & {
    website?: string;
  };
export type AdmissionPayload = z.infer<typeof admissionSchema>;
