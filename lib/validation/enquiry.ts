import { z } from "zod";
import { PROGRAM_SLUGS } from "@/lib/data/program-options";

export { PROGRAM_SLUGS };

/**
 * Strips whitespace, hyphens, parentheses, and an optional leading +91 or 0 prefix
 * to normalize an Indian 10-digit mobile number.
 */
export function normalizeIndianMobile(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, "");
  if (cleaned.startsWith("+91")) {
    return cleaned.slice(3);
  }
  if (cleaned.startsWith("0") && cleaned.length > 10) {
    return cleaned.slice(1);
  }
  return cleaned;
}

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Full name must be at least 2 characters")
  .max(80, "Full name must be 80 characters or fewer")
  .regex(
    /^[a-zA-Z\s.-]+$/,
    "Full name may contain letters, spaces, dots, and hyphens only"
  );

export const mobileSchema = z
  .string()
  .trim()
  .refine((val) => /^[6-9]\d{9}$/.test(normalizeIndianMobile(val)), {
    message: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9",
  })
  .transform((val) => normalizeIndianMobile(val));

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.string().email("Please enter a valid email address"));

export const courseSchema = z
  .string()
  .trim()
  .refine((val) => PROGRAM_SLUGS.includes(val), {
    message: "Please select a course",
  });

export const consentSchema = z.boolean().refine((val) => val === true, {
  message: "Please agree to be contacted about this enquiry",
});

/**
 * Shared enquiry validation schema (reused on client form and Phase 6 server API).
 */
export const enquirySchema = z.object({
  fullName: fullNameSchema,
  mobile: mobileSchema,
  email: emailSchema,
  course: courseSchema,
  consent: consentSchema,
  website: z.string().max(0, "Invalid submission").optional().default(""),
  startedAt: z.number().nonnegative().optional(),
});

export type EnquiryFormInput = z.input<typeof enquirySchema>;
export type EnquiryFormValues = z.output<typeof enquirySchema>;
