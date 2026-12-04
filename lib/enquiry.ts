export type EnquiryAnalyticsEvent =
  | "enquiry_form_viewed"
  | "enquiry_modal_opened"
  | "enquiry_submitted"
  | "enquiry_error"
  | "download_click"
  | "brochure_submit";

export interface EnquiryAnalyticsPayload {
  section: string;
  course?: string;
  errorType?: string;
}

/**
 * Console-logged analytics helper. Strictly excludes any personal data (PII).
 */
export function trackEnquiryEvent(
  eventName: EnquiryAnalyticsEvent,
  { section, course, errorType }: EnquiryAnalyticsPayload
) {
  const detail = {
    event: eventName,
    section,
    ...(course ? { course } : {}),
    ...(errorType ? { errorType } : {}),
    timestamp: new Date().toISOString(),
  };

  console.log(`analytics: ${eventName}`, detail);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(eventName, { detail }));
  }
}

let prefetched = false;

/**
 * Prefetches the dynamic enquiry modal and form bundles when hovering or focusing an Enquire Now trigger.
 */
export function prefetchEnquiryModal() {
  if (prefetched || typeof window === "undefined") return;
  prefetched = true;
  void import("@/components/enquiry/enquiry-modal");
  void import("@/components/enquiry/enquiry-form");
}

export interface OpenEnquiryModalOptions {
  courseSlug?: string;
  courseName?: string;
  section: string;
}

export function openEnquiryModal({
  courseSlug,
  courseName,
  section,
}: OpenEnquiryModalOptions) {
  trackEnquiryEvent("enquiry_modal_opened", {
    section,
    course: courseSlug || "general",
  });

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("open-enquiry-modal", {
        detail: {
          courseSlug,
          courseName,
          section,
        },
      })
    );
  }
}

export function handleBrochureAction({
  programValue,
  programSlug,
  programName,
  section,
}: {
  programValue?: string;
  programSlug?: string;
  programName?: string;
  section: string;
}) {
  trackEnquiryEvent("download_click", {
    course: programSlug || programValue || "general",
    section,
  });

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("open-brochure-modal", {
        detail: {
          programValue,
          programSlug,
          programName,
          section,
        },
      })
    );
  }
}
