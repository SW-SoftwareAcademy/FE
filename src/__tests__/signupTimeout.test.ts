import { router } from "expo-router";
import { completeGoogleSignup } from "@/features/auth/api/googleApi";
import { createEmailSignup } from "@/features/auth/api/signupApi";
import { goGuestHome } from "@/features/auth/lib/goGuestHome";
import { afterSignupTimeout, SIGNUP_FINISHING } from "@/features/auth/hooks/useCompleteSignup";
import { AUTH_TIMEOUT_MS, SIGNUP_TIMEOUT_MS } from "@/shared/api/client";
import { googleSignup, signUp } from "@/shared/api/generated/auth/auth";
import en from "@/shared/i18n/locales/en/my.json";
import ja from "@/shared/i18n/locales/ja/my.json";
import { useToastStore } from "@/shared/stores/toastStore";

jest.mock("expo-router", () => ({
  router: {
    replace: jest.fn(),
    dismissAll: jest.fn(),
    canDismiss: jest.fn(() => false),
  },
}));

jest.mock("@/shared/lib/storage", () => ({
  zustandStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
  tokenStorage: {
    getAccessToken: () => undefined,
    getRefreshToken: () => undefined,
    setTokens: () => undefined,
    clear: () => undefined,
  },
}));

jest.mock("@/shared/api/generated/auth/auth", () => ({
  login: jest.fn(),
  signUp: jest.fn(() => Promise.resolve({})),
  googleLogin: jest.fn(),
  googleSignup: jest.fn(() => Promise.resolve({})),
  cancelGoogleSignup: jest.fn(() => Promise.resolve()),
}));

jest.mock("@/shared/lib/env", () => ({
  env: { apiBaseUrl: "http://localhost", googleWebClientId: "web-client" },
}));

jest.mock("@react-native-google-signin/google-signin", () => ({
  GoogleSignin: { configure: jest.fn(), hasPlayServices: jest.fn(), signIn: jest.fn() },
  isErrorWithCode: () => false,
  isSuccessResponse: () => false,
  statusCodes: {},
}));

const GOOGLE_NOTICE = "가입을 처리하고 있어요 · 잠시 후 Google로 다시 로그인해 주세요";
const EMAIL_NOTICE = "가입을 처리하고 있어요 · 잠시 후 다시 로그인해 주세요";

describe("가입 완료 요청 시간 제한", () => {
  beforeEach(() => jest.clearAllMocks());

  it("가입 완료 요청은 로그인보다 넉넉히(120초) 기다린다", () => {
    expect(SIGNUP_TIMEOUT_MS).toBe(120000);
    expect(SIGNUP_TIMEOUT_MS).toBeGreaterThan(AUTH_TIMEOUT_MS);
  });

  it("Google 가입 완료 요청에 가입용 시간 제한을 쓴다", async () => {
    await completeGoogleSignup({ signupToken: "token" } as never);
    expect(googleSignup).toHaveBeenCalledWith(
      { signupToken: "token" },
      { timeout: SIGNUP_TIMEOUT_MS },
    );
  });

  it("이메일 가입 요청에 가입용 시간 제한을 쓴다", async () => {
    await createEmailSignup()({ email: "fan@test.com" } as never);
    expect(signUp).toHaveBeenCalledWith({ email: "fan@test.com" }, { timeout: SIGNUP_TIMEOUT_MS });
  });
});

describe("가입 시간 초과 뒤 안내", () => {
  beforeEach(() => jest.clearAllMocks());

  it("Google 가입은 오류 대신 처리 중 안내를 띄우고 로그인 화면으로 보낸다", () => {
    afterSignupTimeout("google");
    expect(useToastStore.getState().message).toBe(GOOGLE_NOTICE);
    expect(router.replace).toHaveBeenCalledWith({ pathname: "/auth/login" });
  });

  it("이메일 가입은 이메일을 채운 로그인 화면으로 보낸다", () => {
    afterSignupTimeout("email", "fan@test.com");
    expect(useToastStore.getState().message).toBe(EMAIL_NOTICE);
    expect(router.replace).toHaveBeenCalledWith({
      pathname: "/auth/login",
      params: { email: "fan@test.com" },
    });
  });

  it("새 안내 문구는 영어·일본어 사전에 있다", () => {
    for (const key of [SIGNUP_FINISHING, GOOGLE_NOTICE, EMAIL_NOTICE]) {
      expect(en).toHaveProperty([key]);
      expect(ja).toHaveProperty([key]);
    }
  });
});

describe("로그아웃·세션 만료 뒤 이동", () => {
  beforeEach(() => jest.clearAllMocks());

  it("로그인 화면이 아니라 홈으로 보낸다", () => {
    goGuestHome();
    expect(router.dismissAll).not.toHaveBeenCalled();
    expect(router.replace).toHaveBeenCalledWith("/");
  });

  it("위에 쌓인 화면이 있으면 걷어 내고 홈으로", () => {
    jest.mocked(router.canDismiss).mockReturnValueOnce(true);
    goGuestHome();
    expect(router.dismissAll).toHaveBeenCalled();
    expect(router.replace).toHaveBeenCalledWith("/");
  });
});
