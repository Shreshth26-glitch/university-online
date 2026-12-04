import type { AdmissionPayload } from "@/lib/validation/admission";
import * as mockApi from "./admissions.mock";

export type ApiResponse<T> =
  | { status: "success"; data: T }
  | { status: "validation_error"; message: string; fieldErrors: Record<string, string> }
  | { status: "rate_limited"; message: string; retryAfterSeconds: number }
  | { status: "server_error"; message: string };

export interface SendOtpData {
  expiresInSeconds: number;
  resendCooldownSeconds: number;
  attemptsRemaining: number;
}

export interface VerifyOtpData {
  verified: boolean;
  reason?: "wrong_code" | "expired_code";
}

export interface SubmitApplicationData {
  referenceNumber: string;
  submittedAt: string;
}

export interface SaveDraftData {
  savedAt: string;
}

export type AdmissionDraftPayload = Partial<AdmissionPayload> & {
  step?: number;
};

export interface AdmissionsApiContract {
  sendOtp: (mobile: string) => Promise<ApiResponse<SendOtpData>>;
  verifyOtp: (mobile: string, code: string) => Promise<ApiResponse<VerifyOtpData>>;
  submitApplication: (
    payload: AdmissionPayload
  ) => Promise<ApiResponse<SubmitApplicationData>>;
  saveDraft: (payload: AdmissionDraftPayload) => Promise<ApiResponse<SaveDraftData>>;
}

function getApiMode(): "mock" | "live" {
  const mode = process.env.NEXT_PUBLIC_API_MODE;
  return mode === "live" ? "live" : "mock";
}

const liveApiStub: AdmissionsApiContract = {
  async sendOtp() {
    return {
      status: "server_error",
      message: "Live admissions API is not configured yet (scheduled for Phase 6).",
    };
  },
  async verifyOtp() {
    return {
      status: "server_error",
      message: "Live admissions API is not configured yet (scheduled for Phase 6).",
    };
  },
  async submitApplication() {
    return {
      status: "server_error",
      message: "Live admissions API is not configured yet (scheduled for Phase 6).",
    };
  },
  async saveDraft() {
    return {
      status: "server_error",
      message: "Live admissions API is not configured yet (scheduled for Phase 6).",
    };
  },
};

function resolveImpl(): AdmissionsApiContract {
  return getApiMode() === "live" ? liveApiStub : mockApi;
}

export function sendOtp(mobile: string): Promise<ApiResponse<SendOtpData>> {
  return resolveImpl().sendOtp(mobile);
}

export function verifyOtp(
  mobile: string,
  code: string
): Promise<ApiResponse<VerifyOtpData>> {
  return resolveImpl().verifyOtp(mobile, code);
}

export function submitApplication(
  payload: AdmissionPayload
): Promise<ApiResponse<SubmitApplicationData>> {
  return resolveImpl().submitApplication(payload);
}

export function saveDraft(
  payload: AdmissionDraftPayload
): Promise<ApiResponse<SaveDraftData>> {
  return resolveImpl().saveDraft(payload);
}
