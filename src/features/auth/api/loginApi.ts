import { saveSession } from "@/features/auth/lib/session";
import { parseSuspension, type Suspension } from "@/features/auth/lib/suspension";
import { toApiError } from "@/shared/api/apiError";
import { AUTH_TIMEOUT_MS } from "@/shared/api/client";
import { login } from "@/shared/api/generated/auth/auth";
import type { SessionUser } from "@/shared/stores/sessionStore";

// 이메일 로그인 에러 코드 (Notion 명세)
// 미가입·비밀번호 불일치·Google 전용·관리자 계정은 모두 AUTH401_03 하나로 온다
const WRONG_CREDENTIALS = "AUTH401_03";
const LOCKED = "AUTH429_01"; // 5회 연속 실패 시 5분 잠금 (Retry-After: 남은 초)
const ACCOUNT_UNAVAILABLE = "AUTH403_01"; // 정지·탈퇴 계정

export type LoginResult =
  | { ok: true; user: SessionUser }
  | { ok: false; reason: "locked"; retryAfterSeconds?: number }
  | { ok: false; reason: "suspended"; message?: string; suspension?: Suspension }
  | { ok: false; reason: "wrong" | "network" | "timeout" | "other"; message?: string };

export const loginWithEmail = async (email: string, password: string): Promise<LoginResult> => {
  try {
    const session = await login({ email: email.trim(), password }, { timeout: AUTH_TIMEOUT_MS });
    return { ok: true, user: saveSession(session, "email") };
  } catch (error) {
    const apiError = toApiError(error);
    if (apiError.isTimeout) return { ok: false, reason: "timeout" };
    if (apiError.isNetworkError || apiError.status >= 500) return { ok: false, reason: "network" };
    if (apiError.code === LOCKED || apiError.status === 429) {
      return { ok: false, reason: "locked", retryAfterSeconds: apiError.retryAfterSeconds };
    }
    if (apiError.code === ACCOUNT_UNAVAILABLE || apiError.status === 403) {
      // 정지 정보(accountStatus=SUSPENDED)가 있을 때만 사유·기간을 안내한다 (탈퇴 등은 서버 문구)
      return {
        ok: false,
        reason: "suspended",
        message: apiError.message,
        suspension: parseSuspension(apiError.data),
      };
    }
    if (apiError.code === WRONG_CREDENTIALS || apiError.status === 401) {
      return { ok: false, reason: "wrong" };
    }

    // 입력 형식 오류(GLOBAL400) 등은 서버 문구를 그대로 보여준다
    return { ok: false, reason: "other", message: apiError.message };
  }
};
