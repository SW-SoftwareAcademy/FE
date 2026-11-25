import { clearSession } from "@/features/auth/lib/session";
import { toApiError } from "@/shared/api/apiError";
import {
  requestPasswordReset,
  resetPassword,
  verifyPasswordResetToken,
} from "@/shared/api/generated/auth/auth";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 비밀번호 재설정 에러 코드 (Notion 명세)
const NOT_FOUND = "AUTH404_01"; // 가입되지 않은 이메일 (P02)
const GOOGLE_ACCOUNT = "AUTH409_06"; // Google로만 가입한 계정 (P03)
const RESEND_LIMITED = "AUTH429_03"; // 60초에 한 번 (Retry-After)
const LINK_INVALID = "AUTH400_05"; // 이미 쓴 링크·다시 보내기로 무효가 된 링크·모르는 토큰
const LINK_EXPIRED = "AUTH400_06"; // 30분 경과
const SAME_PASSWORD = "AUTH400_09"; // 지금 비밀번호와 같음 (토큰은 소모되지 않는다)

export type ResetMailResult =
  | { ok: true; resendAfterSeconds?: number }
  | { ok: false; reason: "network" | "notFound" | "google" }
  | { ok: false; reason: "limited"; retryAfterSeconds?: number }
  | { ok: false; reason: "rejected"; message: string };

export const sendResetMail = async (email: string): Promise<ResetMailResult> => {
  try {
    const { resendAfterSeconds } = await requestPasswordReset({ email: email.trim() });
    return { ok: true, resendAfterSeconds };
  } catch (error) {
    const apiError = toApiError(error);
    if (apiError.isNetworkError || apiError.status >= 500) return { ok: false, reason: "network" };
    if (apiError.code === NOT_FOUND) return { ok: false, reason: "notFound" };
    if (apiError.code === GOOGLE_ACCOUNT) return { ok: false, reason: "google" };
    if (apiError.code === RESEND_LIMITED || apiError.status === 429) {
      return { ok: false, reason: "limited", retryAfterSeconds: apiError.retryAfterSeconds };
    }
    return { ok: false, reason: "rejected", message: apiError.message };
  }
};

type ResetTokenState = "valid" | "expired" | "network";

const isLinkDead = (code: string) => code === LINK_INVALID || code === LINK_EXPIRED;

// 메일 링크 token 확인 (만료·사용됨·잘못된 token 은 모두 만료 화면 P11)
export const checkResetToken = async (token?: string): Promise<ResetTokenState> => {
  if (!token) return "expired";
  try {
    const { valid } = await verifyPasswordResetToken({ token });
    return valid ? "valid" : "expired";
  } catch (error) {
    const apiError = toApiError(error);
    return apiError.isNetworkError || apiError.status >= 500 ? "network" : "expired";
  }
};

export type ResetResult =
  | { ok: true; email?: string }
  | { ok: false; reason: "network" | "expired" | "samePassword" }
  | { ok: false; reason: "rejected"; message: string };

// 새 비밀번호 설정: 성공하면 서버가 모든 세션을 끝내므로 이 기기도 로그아웃한다
export const changePassword = async (
  token: string,
  password: string,
  passwordConfirm: string,
): Promise<ResetResult> => {
  try {
    const { email } = await resetPassword({ token, password, passwordConfirm });
    if (useSessionStore.getState().isLoggedIn) clearSession();
    return { ok: true, email };
  } catch (error) {
    const apiError = toApiError(error);
    if (apiError.isNetworkError || apiError.status >= 500) return { ok: false, reason: "network" };
    if (isLinkDead(apiError.code)) return { ok: false, reason: "expired" };
    if (apiError.code === SAME_PASSWORD) return { ok: false, reason: "samePassword" };
    return { ok: false, reason: "rejected", message: apiError.message };
  }
};
