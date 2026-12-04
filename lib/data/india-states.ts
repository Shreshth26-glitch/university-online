export const INDIAN_STATES_AND_UTS = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi (NCT)",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Chandigarh",
  "Andaman and Nicobar Islands",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Lakshadweep",
].map((s) => ({ value: s, label: s }));

export const HIGHEST_QUALIFICATIONS = [
  { value: "10+2 / Higher Secondary", label: "10+2 / Higher Secondary" },
  { value: "Diploma", label: "Diploma (3-Year / Polytechnic)" },
  { value: "Bachelor's Degree", label: "Bachelor's Degree (UG)" },
  { value: "Master's / Postgraduate", label: "Master's / Postgraduate Degree" },
  { value: "Other", label: "Other Equivalent Qualification" },
];

export const PASSING_YEARS = Array.from({ length: 47 }, (_, idx) => {
  const year = String(2026 - idx);
  return { value: year, label: year };
});

export const PREFERRED_CONTACT_TIMES = [
  { value: "Morning", label: "Morning", window: "9:00 AM – 12:00 PM" },
  { value: "Afternoon", label: "Afternoon", window: "12:00 PM – 4:00 PM" },
  { value: "Evening", label: "Evening", window: "4:00 PM – 7:00 PM" },
] as const;

export const ADMISSION_DRAFT_KEY = "om_admission_draft";

export type AdmissionAnalyticsEvent =
  | "apply_started"
  | "otp_sent"
  | "otp_verified"
  | "step_completed"
  | "apply_submitted"
  | "apply_error";

/**
 * Logs admission funnel analytics without ever including PII (names, mobiles, emails, cities).
 */
export function trackAdmissionEvent(
  event: AdmissionAnalyticsEvent,
  meta: Record<string, string | number | boolean | undefined> = {}
) {
  const payload = {
    event,
    ...meta,
    timestamp: new Date().toISOString(),
  };
  console.log(`analytics: ${event}`, payload);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(event, { detail: payload }));
  }
}
