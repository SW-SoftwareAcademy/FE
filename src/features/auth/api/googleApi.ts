import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { Platform } from "react-native";
import { saveSession } from "@/features/auth/lib/session";
import { parseSuspension, type Suspension } from "@/features/auth/lib/suspension";
import { toApiError } from "@/shared/api/apiError";
import { AUTH_TIMEOUT_MS, SIGNUP_TIMEOUT_MS } from "@/shared/api/client";
import { cancelGoogleSignup, googleLogin, googleSignup } from "@/shared/api/generated/auth/auth";
import type { GoogleSignupRequest } from "@/shared/api/generated/model";
import { env } from "@/shared/lib/env";
import type { SessionUser } from "@/shared/stores/sessionStore";

// googleLogin 응답 status (Notion 명세: LOGIN_SUCCESS 면 session, SIGNUP_REQUIRED 면 email·signupToken)
const GOOGLE_STATUS = { login: "LOGIN_SUCCESS", signupRequired: "SIGNUP_REQUIRED" } as const;

// 같은 이메일로 이메일 가입한 계정이 있음 (계정 연결 기능 없음 → 이메일 로그인 안내)
const EMAIL_ACCOUNT_EXISTS = "AUTH409_03";
// 정지·탈퇴 계정
const ACCOUNT_UNAVAILABLE = "AUTH403_01";

let configured = false;

// Google 로그인 SDK 로 ID 토큰(credential)을 받는다 (취소하면 undefined)
// webClientId(=서버가 검증하는 audience) 를 넣어야 서버로 보낼 ID 토큰이 나온다
export const getGoogleCredential = async (): Promise<string | undefined> => {
  if (!env.googleWebClientId) throw new Error("Google 로그인 설정(클라이언트 ID)이 없어요");
  if (!configured) {
    GoogleSignin.configure({
      webClientId: env.googleWebClientId,
      iosClientId: env.googleIosClientId || undefined,
    });
    configured = true;
  }

  try {
    if (Platform.OS === "android") {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    }
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return undefined; // 사용자가 닫음
    // 계정은 골랐는데 ID 토큰이 비어 있으면 취소가 아니라 설정 오류다
    if (!response.data.idToken?.trim()) throw new Error("Google ID 토큰이 없어요");
    return response.data.idToken;
  } catch (error) {
    // 계정 선택 취소가 에러로 오는 기기도 있어 같은 취소로 본다
    if (
      isErrorWithCode(error) &&
      (error.code === statusCodes.IN_PROGRESS || error.code === statusCodes.SIGN_IN_CANCELLED)
    ) {
      return undefined;
    }
    throw error;
  }
};

export type GoogleResult =
  | { ok: true; user: SessionUser }
  | { ok: false; reason: "signup"; signupToken: string; email: string }
  | { ok: false; reason: "emailAccount" }
  | { ok: false; reason: "suspended"; suspension: Suspension }
  | { ok: false; reason: "cancelled" }
  | { ok: false; reason: "timeout" }
  | { ok: false; reason: "failed"; message?: string };

export const signInWithGoogle = async (): Promise<GoogleResult> => {
  let credential: string | undefined;
  try {
    credential = await getGoogleCredential();
  } catch {
    // Play 서비스 없음 · 설정 오류 · 네트워크 → G05 공통 문구
    return { ok: false, reason: "failed" };
  }
  // 빈 credential 로는 로그인 API 를 부르지 않는다 (QA #10)
  if (!credential?.trim()) return { ok: false, reason: "cancelled" };

  try {
    // 첫 가입이면 서버가 회원 준비까지 해서 오래 걸릴 수 있어 기본(10초)보다 넉넉히 기다린다
    const result = await googleLogin({ credential }, { timeout: AUTH_TIMEOUT_MS });
    if (result.status === GOOGLE_STATUS.login && result.session) {
      return { ok: true, user: saveSession(result.session, "google") };
    }
    if (result.status === GOOGLE_STATUS.signupRequired && result.signupToken) {
      return {
        ok: false,
        reason: "signup",
        signupToken: result.signupToken,
        email: result.email ?? "",
      };
    }
    return { ok: false, reason: "failed" };
  } catch (error) {
    const apiError = toApiError(error);
    // 시간 초과여도 서버는 처리를 끝냈을 수 있다. 다시 누르면 Google 계정을 새로 골라 새 ID 토큰으로
    // 다시 묻고, 서버가 그때 상태(가입 필요·로그인)를 알려 주므로 정상 흐름으로 이어진다
    if (apiError.isTimeout) return { ok: false, reason: "timeout" };
    if (apiError.code === EMAIL_ACCOUNT_EXISTS) return { ok: false, reason: "emailAccount" };
    const suspension =
      apiError.code === ACCOUNT_UNAVAILABLE ? parseSuspension(apiError.data) : undefined;
    if (suspension) return { ok: false, reason: "suspended", suspension };
    // ID 토큰 검증 실패(AUTH401_01·02)·설정 오류·네트워크는 G05 공통 문구, 정지 계정만 서버 문구
    return {
      ok: false,
      reason: "failed",
      message: apiError.code === ACCOUNT_UNAVAILABLE ? apiError.message : undefined,
    };
  }
};

// 가입을 그만두면 받은 signupToken 을 폐기한다 (실패해도 만료되므로 무시)
export const discardGoogleSignup = (signupToken?: string) => {
  if (!signupToken) return;
  cancelGoogleSignup({ signupToken }).catch(() => undefined);
};

// Google 가입 완료 요청. 서버 처리가 수십 초~몇 분 걸리는 일이 있어 넉넉히(120초) 기다린다
export const completeGoogleSignup = (request: GoogleSignupRequest) =>
  googleSignup(request, { timeout: SIGNUP_TIMEOUT_MS });
