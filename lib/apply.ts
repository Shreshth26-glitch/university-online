export interface AnalyticsPayload {
  program?: string;
  programSlug?: string;
  section: string;
}

export function trackEvent(
  eventName:
    | "apply_click"
    | "apply_submit"
    | "download_click"
    | "brochure_submit",
  { program = "general", programSlug, section }: AnalyticsPayload
) {
  console.log(`analytics: ${eventName}`, {
    event: eventName,
    programSlug: programSlug || program,
    section,
    timestamp: new Date().toISOString(),
  });

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(eventName, {
        detail: { programSlug: programSlug || program, section },
      })
    );
  }
}

export function trackApplyClick(payload: AnalyticsPayload) {
  trackEvent("apply_click", payload);
}

export function buildApplyUrl(programSlug?: string): string {
  if (programSlug) {
    return `/apply?program=${encodeURIComponent(programSlug)}`;
  }
  return "/apply";
}

export function handleApplyAction({
  programValue,
  programSlug,
  programName,
  section,
}: {
  programValue?: string;
  programSlug?: string;
  programName?: string;
  section: string;
  lockProgram?: boolean;
}) {
  const resolvedSlug = programSlug || programValue;
  trackApplyClick({
    program: resolvedSlug || programName || "general",
    programSlug: resolvedSlug,
    section,
  });

  if (typeof window === "undefined") return;
  window.location.assign(buildApplyUrl(resolvedSlug));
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
  trackEvent("download_click", {
    program: programSlug || programName || programValue || "general",
    programSlug: programSlug || programValue,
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
