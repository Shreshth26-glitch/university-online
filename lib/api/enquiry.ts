export interface SubmitEnquiryPayload {
  fullName: string;
  mobile: string;
  email: string;
  course: string;
  consent: boolean;
  website?: string;
  startedAt: number;
  idempotencyKey: string;
  section?: string;
}

export type EnquiryField =
  | "fullName"
  | "mobile"
  | "email"
  | "course"
  | "consent";

export type EnquiryApiResponse =
  | {
      status: "success";
      referenceId: string;
      message: string;
    }
  | {
      status: "validation_error";
      message: string;
      fieldErrors: Partial<Record<EnquiryField, string>>;
    }
  | {
      status: "rate_limited";
      message: string;
      retryAfterSeconds: number;
    }
  | {
      status: "server_error";
      message: string;
    };

const MOCK_DELAY_MS = 600;
const submittedKeys = new Map<
  string,
  { status: "success"; referenceId: string; message: string }
>();

async function mockSubmitEnquiry(
  payload: SubmitEnquiryPayload
): Promise<EnquiryApiResponse> {
  const existing = submittedKeys.get(payload.idempotencyKey);
  if (existing) {
    return existing;
  }

  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));

  const year = new Date().getFullYear();
  const suffix = String(Math.floor(100000 + Math.random() * 900000));
  const result = {
    status: "success" as const,
    referenceId: `ENQ-${year}-${suffix}`,
    message: "Thanks, we will contact you shortly",
  };
  submittedKeys.set(payload.idempotencyKey, result);
  return result;
}

async function liveSubmitEnquiry(
  payload: SubmitEnquiryPayload
): Promise<EnquiryApiResponse> {
  try {
    const res = await fetch("/api/enquiry", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Idempotency-Key": payload.idempotencyKey,
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 429) {
      const retryAfter = Number(res.headers.get("Retry-After") || "60");
      return {
        status: "rate_limited",
        message: "Too many enquiries right now. Please try again shortly.",
        retryAfterSeconds: Number.isFinite(retryAfter) ? retryAfter : 60,
      };
    }

    const data = await res.json().catch(() => null);

    if (res.status === 400 && data?.fieldErrors) {
      return {
        status: "validation_error",
        message: data.message || "Please check the highlighted fields.",
        fieldErrors: data.fieldErrors,
      };
    }

    if (!res.ok) {
      return {
        status: "server_error",
        message:
          data?.message ||
          "We could not submit your enquiry right now. Please try again.",
      };
    }

    return {
      status: "success",
      referenceId: data?.referenceId || "ENQ-PENDING",
      message: data?.message || "Thanks, we will contact you shortly",
    };
  } catch {
    return {
      status: "server_error",
      message:
        "Network error. Please check your connection and tap Request a Call Back again.",
    };
  }
}

export async function submitEnquiry(
  payload: SubmitEnquiryPayload
): Promise<EnquiryApiResponse> {
  const mode = process.env.NEXT_PUBLIC_API_MODE === "live" ? "live" : "mock";
  if (mode === "live") {
    return liveSubmitEnquiry(payload);
  }
  return mockSubmitEnquiry(payload);
}
