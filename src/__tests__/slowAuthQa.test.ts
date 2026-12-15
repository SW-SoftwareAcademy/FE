import { AxiosError } from "axios";
import { signInWithGoogle } from "@/features/auth/api/googleApi";
import { createEmailSignup } from "@/features/auth/api/signupApi";
import { isRefreshingOutdated } from "@/features/ticket/hooks/useTicketQuery";
import { ApiError, toApiError } from "@/shared/api/apiError";
import { AUTH_TIMEOUT_MS } from "@/shared/api/client";
import { googleLogin, login, signUp } from "@/shared/api/generated/auth/auth";
import { STALE_TIME } from "@/shared/api/queryClient";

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
  signUp: jest.fn(),
  googleLogin: jest.fn(),
  cancelGoogleSignup: jest.fn(() => Promise.resolve()),
}));

jest.mock("@/shared/lib/env", () => ({
  env: { apiBaseUrl: "http://localhost", googleWebClientId: "web-client" },
}));

jest.mock("@react-native-google-signin/google-signin", () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(() => Promise.resolve(true)),
    signIn: jest.fn(() => Promise.resolve({ type: "success", data: { idToken: "id-token" } })),
  },
  isErrorWithCode: () => false,
  isSuccessResponse: (response: { type: string }) => response.type === "success",
  statusCodes: { IN_PROGRESS: "IN_PROGRESS", SIGN_IN_CANCELLED: "SIGN_IN_CANCELLED" },
}));

const timeoutError = () => new ApiError({ status: 0, code: "TIMEOUT", message: "" });

const SESSION = {
  accessToken: "access",
  refreshToken: "refresh",
  member: { memberId: 7, email: "fan@test.com", memberType: "FAN", displayName: "나루" },
};

const REQUEST = {
  email: "fan@test.com",
  verificationToken: "verify",
  password: "pw1234567",
  passwordConfirm: "pw1234567",
  memberType: "FAN",
} as Parameters<typeof signUp>[0];

describe("응답 시간 초과", () => {
  it("axios 시간 초과를 TIMEOUT 으로 구분한다 (네트워크 오류로도 본다)", () => {
    const error = toApiError(new AxiosError("timeout of 10000ms exceeded", "ECONNABORTED"));
    expect(error.isTimeout).toBe(true);
    expect(error.isNetworkError).toBe(true);
    expect(toApiError(new AxiosError("Network Error", "ERR_NETWORK")).isTimeout).toBe(false);
  });

  it("Google 로그인은 넉넉히 기다리고, 시간 초과면 timeout 으로 알려 준다", async () => {
    jest.mocked(googleLogin).mockRejectedValueOnce(timeoutError());

    await expect(signInWithGoogle()).resolves.toEqual({ ok: false, reason: "timeout" });
    expect(googleLogin).toHaveBeenCalledWith(
      { credential: "id-token" },
      { timeout: AUTH_TIMEOUT_MS },
    );
  });
});

describe("이메일 가입 시간 초과 뒤 이어 가기", () => {
  beforeEach(() => jest.clearAllMocks());

  it("시간 초과면 같은 이메일·비밀번호로 로그인해 세션을 받는다", async () => {
    jest.mocked(signUp).mockRejectedValueOnce(timeoutError());
    jest.mocked(login).mockResolvedValueOnce(SESSION as never);

    await expect(createEmailSignup()(REQUEST)).resolves.toBe(SESSION);
    expect(login).toHaveBeenCalledWith(
      { email: "fan@test.com", password: "pw1234567" },
      { timeout: AUTH_TIMEOUT_MS },
    );
  });

  it("아직 가입 전이면 원래 시간 초과 에러를 던지고, 다시 보낼 때 '이미 가입' 이면 로그인으로 이어 간다", async () => {
    const send = createEmailSignup();
    jest.mocked(signUp).mockRejectedValueOnce(timeoutError());
    jest
      .mocked(login)
      .mockRejectedValueOnce(new ApiError({ status: 401, code: "AUTH401_03", message: "" }));
    await expect(send(REQUEST)).rejects.toMatchObject({ code: "TIMEOUT" });

    jest
      .mocked(signUp)
      .mockRejectedValueOnce(new ApiError({ status: 409, code: "AUTH409_01", message: "" }));
    jest.mocked(login).mockResolvedValueOnce(SESSION as never);
    await expect(send(REQUEST)).resolves.toBe(SESSION);
  });

  it("시간 초과가 없었으면 '이미 가입' 은 그대로 알린다", async () => {
    const taken = new ApiError({ status: 409, code: "AUTH409_01", message: "" });
    jest.mocked(signUp).mockRejectedValueOnce(taken);

    await expect(createEmailSignup()(REQUEST)).rejects.toBe(taken);
    expect(login).not.toHaveBeenCalled();
  });
});

describe("뱃표 상세 캐시", () => {
  const now = 1_000_000;

  it("오래된 캐시를 다시 받는 중이면 불러오는 중으로 본다", () => {
    const base = { isFetching: true, isFetchedAfterMount: false };
    expect(isRefreshingOutdated({ ...base, dataUpdatedAt: now - STALE_TIME.short - 1 }, now)).toBe(
      true,
    );
    // 방금 받은 캐시는 그대로 보여 주고 뒤에서 다시 받는다
    expect(isRefreshingOutdated({ ...base, dataUpdatedAt: now - 1000 }, now)).toBe(false);
    // 이 화면에서 한 번 받은 뒤(당겨서 새로 고침 등)는 내용을 가리지 않는다
    expect(
      isRefreshingOutdated({ isFetching: true, isFetchedAfterMount: true, dataUpdatedAt: 0 }, now),
    ).toBe(false);
  });
});
