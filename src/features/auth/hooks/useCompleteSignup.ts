import { router } from "expo-router";
import { useState } from "react";
import type { PortfolioValue } from "@/features/artistApply/components/ApplySteps";
import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import { AGE_GROUP_CODE, type AgeGroup } from "@/features/auth/constants";
import {
  MARKETING_TERMS_ID,
  type SignupTerm,
  toAgreements,
} from "@/features/auth/hooks/useSignupTerms";
import { type AuthProvider, saveSession } from "@/features/auth/lib/session";
import { needsArtistApply, syncArtistStatus } from "@/features/auth/lib/syncArtistStatus";
import { normalizeName } from "@/features/auth/lib/validators";
import { useSettingsStore } from "@/features/settings/store/settingsStore";
import { getApiErrorMessage, toApiError } from "@/shared/api/apiError";
import type { SessionResponse, SignUpRequest } from "@/shared/api/generated/model";
import { useNotificationStore } from "@/shared/stores/notificationStore";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

// 가입 에러 코드 (Notion 명세)
const EMAIL_TAKEN = "AUTH409_01"; // 가입 직전에 이메일이 선점됨
const VERIFY_AGAIN = "AUTH400_08"; // 이메일 인증 토큰 없음·불일치·만료(30분)·이미 사용
const GOOGLE_TOKEN_EXPIRED = "AUTH401_06"; // Google 가입 임시 토큰 만료(10분)·이미 사용

export interface SignupProfile {
  role: "fan" | "artist";
  nickname: string;
  age?: AgeGroup;
  country?: string;
}

// 이메일·Google 가입이 함께 쓰는 요청 본문
export type SignupBody = Pick<
  SignUpRequest,
  | "memberType"
  | "nickname"
  | "artistName"
  | "ageGroup"
  | "agreements"
  | "countryCode"
  | "preferredLanguage"
>;

interface CompleteParams {
  profile: SignupProfile;
  terms: SignupTerm[];
  agreed: string[];
  portfolio?: PortfolioValue;
  // 이메일 가입: 시간 초과 뒤 로그인 화면에 채워 둘 이메일
  email?: string;
  send: (body: SignupBody) => Promise<SessionResponse>;
}

// 가입 완료 요청을 기다리는 동안 화면에 띄우는 안내
export const SIGNUP_FINISHING = "가입을 마무리하고 있어요 · 잠시만 기다려 주세요";

// 넉넉히 기다려도 시간 초과면 서버는 아직 가입을 처리하는 중일 수 있다.
// 오류로 보이지 않게 안내하고, 가입 폼을 다시 채우지 않도록 로그인 화면으로 보낸다
// (나중에 로그인하면 가입된 회원으로 바로 들어온다)
export const afterSignupTimeout = (provider: AuthProvider, email?: string) => {
  useToastStore
    .getState()
    .show(
      provider === "google"
        ? "가입을 처리하고 있어요 · 잠시 후 Google로 다시 로그인해 주세요"
        : "가입을 처리하고 있어요 · 잠시 후 다시 로그인해 주세요",
    );
  router.replace(
    provider === "email" && email
      ? { pathname: "/auth/login", params: { email } }
      : { pathname: "/auth/login" },
  );
};

const toSignupBody = (
  profile: SignupProfile,
  terms: SignupTerm[],
  agreed: string[],
): SignupBody => {
  const isArtist = profile.role === "artist";
  const name = normalizeName(profile.nickname, isArtist);

  return {
    memberType: isArtist ? "ARTIST" : "FAN",
    nickname: isArtist ? undefined : name,
    artistName: isArtist ? name : undefined,
    ageGroup: !isArtist && profile.age ? AGE_GROUP_CODE[profile.age] : undefined,
    agreements: toAgreements(terms, agreed),
    // 현재 내 위치는 팬·작가 모두 필수
    countryCode: profile.country,
    preferredLanguage: useSettingsStore.getState().language,
  };
};

// onVerifyAgain: 이메일 인증 토큰이 쓸 수 없게 됐을 때 (이메일 가입만) 인증 단계로 돌려보낸다
export default function useCompleteSignup(provider: AuthProvider, onVerifyAgain?: () => void) {
  const [loading, setLoading] = useState(false);
  const [emailTaken, setEmailTaken] = useState(false);
  const signIn = useSessionStore((state) => state.signIn);

  const complete = async ({ profile, terms, agreed, portfolio, email, send }: CompleteParams) => {
    // 가입 요청에는 SNS·포트폴리오가 없어 작가 신청서로 채워 두고 신청 화면에서 보낸다
    const saveArtistDraft = () => {
      if (profile.role !== "artist" || !portfolio) return;
      useArtistApplyStore.getState().saveDraft({
        artistName: normalizeName(profile.nickname, true),
        ...portfolio,
        files: portfolio.files.filter((file) => !file.error),
      });
    };
    setLoading(true);
    try {
      const session = await send(toSignupBody(profile, terms, agreed));
      const user = saveSession(session, provider);
      if (agreed.includes(MARKETING_TERMS_ID)) {
        useSettingsStore.getState().setAlert("marketing", true);
      }
      signIn(user);
      syncArtistStatus(user);
      saveArtistDraft();
      if (needsArtistApply(user)) {
        // 가입 완료 화면을 건너뛰므로 알림 권한은 여기서 묻는다 (심사 결과를 알림으로 받음)
        useNotificationStore.getState().enable();
        router.replace("/artist-apply");
        return;
      }
      router.replace({ pathname: "/auth/done", params: { role: profile.role } });
    } catch (error) {
      const { code, isTimeout } = toApiError(error);
      const toast = useToastStore.getState().show;
      if (isTimeout) {
        // 나중에 로그인하면 작가 신청 화면에서 이어 쓰도록 포트폴리오도 남겨 둔다
        saveArtistDraft();
        afterSignupTimeout(provider, email);
      } else if (code === EMAIL_TAKEN) {
        setEmailTaken(true);
      } else if (code === VERIFY_AGAIN && onVerifyAgain) {
        toast("이메일 인증 시간이 지났어요. 다시 인증해 주세요");
        onVerifyAgain();
      } else if (code === GOOGLE_TOKEN_EXPIRED) {
        toast("가입 시간이 지났어요. Google로 다시 시작해 주세요");
        router.replace("/auth/login");
      } else {
        // 닉네임·활동명 선점(409 AUTH409_02·04)·약관 게시 전(503 AUTH503_01)·
        // 탈퇴 후 재가입 제한(409 AUTH409_07) 등은 서버 문구로 안내
        toast(getApiErrorMessage(error, "가입하지 못했어요. 잠시 후 다시 시도해 주세요"));
      }
    } finally {
      setLoading(false);
    }
  };

  return { complete, loading, emailTaken, clearEmailTaken: () => setEmailTaken(false) };
}
