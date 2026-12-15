import { toApiError } from "@/shared/api/apiError";
import { AUTH_TIMEOUT_MS, SIGNUP_TIMEOUT_MS } from "@/shared/api/client";
import {
  checkName,
  confirmEmailVerification,
  login,
  sendEmailVerification,
  signUp,
} from "@/shared/api/generated/auth/auth";
import { CheckNameMemberType, type SignUpRequest } from "@/shared/api/generated/model";

// 인증번호 확인 에러 코드 (Notion 명세)
const CODE_WRONG = "AUTH400_03"; // 틀림: data.failedAttempts·maxAttempts (발송 이력이 없으면 data null)
const CODE_EXPIRED = "AUTH400_04"; // 발송 3분 경과
const CODE_EXHAUSTED = "AUTH400_10"; // 5회 실패, 새 인증번호를 받아야 한다
// 인증번호 발송 에러 코드
const EMAIL_TAKEN = "AUTH409_01";
const SEND_LIMITED = "AUTH429_02"; // 같은 이메일 60초에 한 번·하루 10회 (Retry-After)

export type NameCheckResult =
  { status: "available" | "taken" | "network" } | { status: "invalid"; message: string };

export const checkNickname = async (name: string, artist: boolean): Promise<NameCheckResult> => {
  try {
    const result = await checkName({
      memberType: artist ? CheckNameMemberType.ARTIST : CheckNameMemberType.FAN,
      name: name.trim(),
    });
    return { status: result.available ? "available" : "taken" };
  } catch (error) {
    const apiError = toApiError(error);
    if (apiError.isNetworkError || apiError.status >= 500) return { status: "network" };
    // 중복이어도 200(available=false), 형식 위반만 400 GLOBAL400
    return { status: "invalid", message: apiError.message };
  }
};

export type CodeRequestResult =
  | { ok: true; expiresInSeconds?: number }
  | { ok: false; reason: "taken" | "network" }
  // 발송 제한(429 AUTH429_02)은 남은 초와 함께 안내, 그 밖은 서버 문구
  | { ok: false; reason: "limited"; retryAfterSeconds?: number }
  | { ok: false; reason: "other"; message: string };

export const requestEmailCode = async (email: string): Promise<CodeRequestResult> => {
  try {
    const { expiresInSeconds } = await sendEmailVerification({ email: email.trim() });
    return { ok: true, expiresInSeconds };
  } catch (error) {
    const apiError = toApiError(error);
    if (apiError.isNetworkError || apiError.status >= 500) return { ok: false, reason: "network" };
    if (apiError.code === EMAIL_TAKEN) return { ok: false, reason: "taken" };
    if (apiError.code === SEND_LIMITED || apiError.status === 429) {
      return { ok: false, reason: "limited", retryAfterSeconds: apiError.retryAfterSeconds };
    }
    return { ok: false, reason: "other", message: apiError.message };
  }
};

export type CodeVerifyResult =
  | { ok: true; verificationToken: string }
  // 서버가 센 실패 횟수 (발송 이력이 없으면 없음)
  | { ok: false; reason: "wrong"; failedAttempts?: number; maxAttempts?: number }
  | { ok: false; reason: "exhausted" | "expired" | "network" }
  | { ok: false; reason: "other"; message: string };

const readAttempts = (data: unknown) => {
  if (!data || typeof data !== "object") return {};
  const { failedAttempts, maxAttempts } = data as Record<string, unknown>;
  return {
    failedAttempts: typeof failedAttempts === "number" ? failedAttempts : undefined,
    maxAttempts: typeof maxAttempts === "number" ? maxAttempts : undefined,
  };
};

export const verifyEmailCode = async (email: string, code: string): Promise<CodeVerifyResult> => {
  try {
    const result = await confirmEmailVerification({ email: email.trim(), code });
    if (!result.verified || !result.verificationToken) return { ok: false, reason: "wrong" };
    return { ok: true, verificationToken: result.verificationToken };
  } catch (error) {
    const apiError = toApiError(error);
    if (apiError.isNetworkError || apiError.status >= 500) return { ok: false, reason: "network" };
    if (apiError.code === CODE_EXHAUSTED) return { ok: false, reason: "exhausted" };
    if (apiError.code === CODE_EXPIRED) return { ok: false, reason: "expired" };
    if (apiError.code === CODE_WRONG) {
      return { ok: false, reason: "wrong", ...readAttempts(apiError.data) };
    }
    return { ok: false, reason: "other", message: apiError.message };
  }
};

// 가입 요청 결과가 이 코드면, 앞서 시간 초과된 요청을 서버가 이미 끝낸 것일 수 있다
const DONE_BEFORE_CODES = ["AUTH409_01", "AUTH400_08"]; // 이메일 선점 · 인증 토큰 이미 사용

// 이메일 가입 요청 (가입 화면마다 하나 만든다)
// 첫 가입은 서버 처리가 오래 걸릴 수 있어 넉넉히(120초) 기다린다.
// 그래도 시간 초과되면 서버는 가입을 끝냈을 수 있으니 같은 이메일·비밀번호로 로그인해 이어 간다
export const createEmailSignup = () => {
  let timedOut = false;

  return async (request: SignUpRequest) => {
    try {
      return await signUp(request, { timeout: SIGNUP_TIMEOUT_MS });
    } catch (error) {
      const apiError = toApiError(error);
      const maybeDone =
        apiError.isTimeout || (timedOut && DONE_BEFORE_CODES.includes(apiError.code));
      if (apiError.isTimeout) timedOut = true;
      if (!maybeDone) throw error;
      try {
        return await login(
          { email: request.email, password: request.password },
          { timeout: AUTH_TIMEOUT_MS },
        );
      } catch {
        // 아직 가입 전이면 원래 에러로 안내한다
        throw error;
      }
    }
  };
};
