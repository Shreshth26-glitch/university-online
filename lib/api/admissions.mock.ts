import {
  admissionSchema,
  mobileSchema,
  type AdmissionPayload,
} from "@/lib/validation/admission";
import type {
  AdmissionDraftPayload,
  ApiResponse,
  SaveDraftData,
  SendOtpData,
  SubmitApplicationData,
  VerifyOtpData,
} from "./admissions";

const MOCK_DELAY_MS = 600;
const OTP_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_SENDS = 3;
const OTP_STORAGE_KEY = "om_mock_otp_meta";
const IDEMPOTENCY_STORAGE_KEY = "om_mock_submitted_refs";

interface MockOtpMeta {
  mobile: string;
  sentTimestamps: number[];
  lastIssuedAt: number;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readOtpMeta(mobile: string): MockOtpMeta {
  if (typeof window === "undefined") {
    return { mobile, sentTimestamps: [], lastIssuedAt: 0 };
  }
  try {
    const raw = window.sessionStorage.getItem(OTP_STORAGE_KEY);
    if (!raw) return { mobile, sentTimestamps: [], lastIssuedAt: 0 };
    const parsed = JSON.parse(raw) as MockOtpMeta;
    if (parsed.mobile !== mobile) {
      return { mobile, sentTimestamps: [], lastIssuedAt: 0 };
    }
    return parsed;
  } catch {
    return { mobile, sentTimestamps: [], lastIssuedAt: 0 };
  }
}

function writeOtpMeta(meta: MockOtpMeta) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota issues in mock
  }
}

function generateReferenceNumber(): string {
  const year = new Date().getFullYear();
  const suffix = String(Math.floor(100000 + Math.random() * 900000));
  return `ADM-${year}-${suffix}`;
}

export async function sendOtp(
  mobile: string
): Promise<ApiResponse<SendOtpData>> {
  await delay(MOCK_DELAY_MS);

  const parsedMobile = mobileSchema.safeParse(mobile);
  if (!parsedMobile.success) {
    return {
      status: "validation_error",
      message: "Invalid mobile number",
      fieldErrors: {
        mobile: parsedMobile.error.issues[0]?.message || "Invalid mobile number",
      },
    };
  }

  const normalized = parsedMobile.data;
  const now = Date.now();
  const existing = readOtpMeta(normalized);
  const activeWindowSends = existing.sentTimestamps.filter(
    (ts) => now - ts < OTP_WINDOW_MS
  );

  if (activeWindowSends.length >= MAX_OTP_SENDS) {
    const oldest = activeWindowSends[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((OTP_WINDOW_MS - (now - oldest)) / 1000)
    );
    return {
      status: "rate_limited",
      message: `Maximum of ${MAX_OTP_SENDS} OTP requests reached in 10 minutes. Please wait before trying again.`,
      retryAfterSeconds,
    };
  }

  const updatedTimestamps = [...activeWindowSends, now];
  writeOtpMeta({
    mobile: normalized,
    sentTimestamps: updatedTimestamps,
    lastIssuedAt: now,
  });

  return {
    status: "success",
    data: {
      expiresInSeconds: OTP_EXPIRY_MS / 1000,
      resendCooldownSeconds: 30,
      attemptsRemaining: MAX_OTP_SENDS - updatedTimestamps.length,
    },
  };
}

export async function verifyOtp(
  mobile: string,
  code: string
): Promise<ApiResponse<VerifyOtpData>> {
  await delay(MOCK_DELAY_MS);

  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return {
      status: "server_error",
      message: "You appear to be offline. Check your connection and retry.",
    };
  }

  const parsedMobile = mobileSchema.safeParse(mobile);
  if (!parsedMobile.success) {
    return {
      status: "validation_error",
      message: "Invalid mobile number",
      fieldErrors: {
        mobile: parsedMobile.error.issues[0]?.message || "Invalid mobile number",
      },
    };
  }

  const normalized = parsedMobile.data;
  const meta = readOtpMeta(normalized);
  const now = Date.now();

  if (!meta.lastIssuedAt || now - meta.lastIssuedAt > OTP_EXPIRY_MS) {
    return {
      status: "validation_error",
      message: "This OTP has expired. Please request a new code.",
      fieldErrors: {
        otp: "This OTP has expired. Please click Resend OTP to get a new code.",
      },
    };
  }

  const cleanedCode = code.trim();
  if (cleanedCode === "123456") {
    return {
      status: "success",
      data: {
        verified: true,
      },
    };
  }

  return {
    status: "validation_error",
    message: "The verification code entered is incorrect.",
    fieldErrors: {
      otp: "Incorrect OTP code. Please check your SMS and try again (hint for demo: 123456).",
    },
  };
}

export async function submitApplication(
  payload: AdmissionPayload
): Promise<ApiResponse<SubmitApplicationData>> {
  await delay(MOCK_DELAY_MS);

  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return {
      status: "server_error",
      message:
        "Network error: unable to submit while offline. Your form entries are preserved — please retry when connected.",
    };
  }

  if (payload.website && payload.website.trim().length > 0) {
    return {
      status: "validation_error",
      message: "Submission rejected.",
      fieldErrors: {
        website: "Bot check failed.",
      },
    };
  }

  const parsed = admissionSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const path = String(issue.path[0] || "form");
      if (!fieldErrors[path]) {
        fieldErrors[path] = issue.message;
      }
    }
    return {
      status: "validation_error",
      message: "Please correct the highlighted fields before submitting.",
      fieldErrors,
    };
  }

  // Idempotency handling so double-taps cannot generate two distinct reference IDs
  const key = parsed.data.idempotencyKey;
  if (key && typeof window !== "undefined") {
    try {
      const rawMap = window.sessionStorage.getItem(IDEMPOTENCY_STORAGE_KEY);
      const map: Record<string, SubmitApplicationData> = rawMap
        ? JSON.parse(rawMap)
        : {};
      if (map[key]) {
        return { status: "success", data: map[key] };
      }
      const created: SubmitApplicationData = {
        referenceNumber: generateReferenceNumber(),
        submittedAt: new Date().toISOString(),
      };
      map[key] = created;
      window.sessionStorage.setItem(IDEMPOTENCY_STORAGE_KEY, JSON.stringify(map));
      return { status: "success", data: created };
    } catch {
      // Fall through if sessionStorage unavailable
    }
  }

  return {
    status: "success",
    data: {
      referenceNumber: generateReferenceNumber(),
      submittedAt: new Date().toISOString(),
    },
  };
}

export async function saveDraft(
  _payload: AdmissionDraftPayload
): Promise<ApiResponse<SaveDraftData>> {
  await delay(150);
  return {
    status: "success",
    data: {
      savedAt: new Date().toISOString(),
    },
  };
}
