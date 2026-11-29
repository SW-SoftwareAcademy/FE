import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { Platform } from "react-native";
import { saveSession } from "@/features/auth/lib/session";
import { toApiError } from "@/shared/api/apiError";
import { cancelGoogleSignup, googleLogin } from "@/shared/api/generated/auth/auth";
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
    return response.data.idToken ?? undefined;
  } catch (error) {
    if (isErrorWithCode(error) && error.code === statusCodes.IN_PROGRESS) return undefined;
    throw error;
  }
};

export type GoogleResult =
  | { ok: true; user: SessionUser }
  | { ok: false; reason: "signup"; signupToken: string; email: string }
  | { ok: false; reason: "emailAccount" }
  | { ok: false; reason: "cancelled" }
  | { ok: false; reason: "failed"; message?: string };

export const signInWithGoogle = async (): Promise<GoogleResult> => {
  let credential: string | undefined;
  try {
    credential = await getGoogleCredential();
  } catch {
    // Play 서비스 없음 · 설정 오류 · 네트워크 → G05 공통 문구
    return { ok: false, reason: "failed" };
  }
  if (!credential) return { ok: false, reason: "cancelled" };

  try {
    const result = await googleLogin({ credential });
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
    if (apiError.code === EMAIL_ACCOUNT_EXISTS) return { ok: false, reason: "emailAccount" };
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
