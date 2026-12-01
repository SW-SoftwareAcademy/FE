import { loginWithEmail } from "@/features/auth/api/loginApi";
import { verifyEmailCode } from "@/features/auth/api/signupApi";
import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import { logout, toSessionUser } from "@/features/auth/lib/session";
import { needsArtistApply, syncArtistStatus } from "@/features/auth/lib/syncArtistStatus";
import { ApiError, isForbidden } from "@/shared/api/apiError";
import {
  confirmEmailVerification,
  login,
  logout as logoutApi,
} from "@/shared/api/generated/auth/auth";
import { tokenStorage } from "@/shared/lib/storage";
import { useSessionStore } from "@/shared/stores/sessionStore";

jest.mock("@/shared/lib/storage", () => {
  const memory = new Map<string, string>();

  return {
    zustandStorage: {
      getItem: (name: string) => memory.get(name) ?? null,
      setItem: (name: string, value: string) => memory.set(name, value),
      removeItem: (name: string) => memory.delete(name),
    },
    tokenStorage: {
      getAccessToken: () => memory.get("accessToken"),
      getRefreshToken: () => memory.get("refreshToken"),
      setTokens: (accessToken: string, refreshToken: string) => {
        memory.set("accessToken", accessToken);
        memory.set("refreshToken", refreshToken);
      },
      clear: () => {
        memory.delete("accessToken");
        memory.delete("refreshToken");
      },
    },
  };
});

jest.mock("@/shared/api/generated/auth/auth", () => ({
  login: jest.fn(),
  logout: jest.fn(() => Promise.resolve()),
  confirmEmailVerification: jest.fn(),
}));

const mockedLogin = jest.mocked(login);
const mockedConfirm = jest.mocked(confirmEmailVerification);

const SESSION = {
  accessToken: "access",
  refreshToken: "refresh",
  member: {
    memberId: 7,
    email: "fan@test.com",
    memberType: "FAN",
    displayName: "나루",
    role: "USER",
    artistStatus: "NOT_SUBMITTED",
  },
};

beforeEach(() => {
  tokenStorage.clear();
  useSessionStore.getState().setLoggedIn(false);
  jest.clearAllMocks();
});

describe("toSessionUser", () => {
  it("승인된 작가를 artist·approved 로 바꾼다", () => {
    const user = toSessionUser(
      { memberId: 1, memberType: "ARTIST", artistStatus: "APPROVED", displayName: "하린" },
      "email",
    );

    expect(user).toMatchObject({ memberId: 1, role: "artist", artistReview: "approved" });
  });

  it("심사 중 작가는 pending, 팬은 심사 상태가 없다", () => {
    expect(toSessionUser({ memberType: "ARTIST", artistStatus: "PENDING" }, "email")).toMatchObject(
      { role: "artist", artistReview: "pending" },
    );
    expect(toSessionUser(SESSION.member, "google")).toMatchObject({
      role: "fan",
      artistReview: undefined,
      nickname: "나루",
      provider: "google",
    });
  });
});

describe("toSessionUser 작가 심사 상태", () => {
  it.each([
    ["REJECTED", "rejected"],
    ["REVOKED", "rejected"],
    ["NOT_SUBMITTED", "none"],
  ])("%s 는 %s", (artistStatus, artistReview) => {
    expect(toSessionUser({ memberType: "ARTIST", artistStatus }, "email")).toMatchObject({
      artistReview,
    });
  });
});

describe("작가 신청 상태 동기화", () => {
  it("신청 이력이 없는 작가만 신청 화면으로 보낸다", () => {
    const notSubmitted = toSessionUser(
      { memberType: "ARTIST", artistStatus: "NOT_SUBMITTED" },
      "email",
    );
    const pending = toSessionUser({ memberType: "ARTIST", artistStatus: "PENDING" }, "email");

    expect(needsArtistApply(notSubmitted)).toBe(true);
    expect(needsArtistApply(pending)).toBe(false);
    expect(needsArtistApply(toSessionUser(SESSION.member, "email"))).toBe(false);
  });

  it.each([
    ["NOT_SUBMITTED", "none"],
    ["PENDING", "pending"],
    ["APPROVED", "approved"],
    ["REVOKED", "rejected"],
  ])("작가 %s 는 신청 상태 %s", (artistStatus, status) => {
    syncArtistStatus(toSessionUser({ memberType: "ARTIST", artistStatus }, "email"));
    expect(useArtistApplyStore.getState().status).toBe(status);
  });

  it("팬은 미신청으로 둔다", () => {
    useArtistApplyStore.getState().setStatus("pending");
    syncArtistStatus(toSessionUser(SESSION.member, "email"));
    expect(useArtistApplyStore.getState().status).toBe("none");
  });
});

describe("로그인 모드", () => {
  const base = { memberId: 1, email: "a@b.c", nickname: "하늘조각", provider: "email" } as const;

  it("승인된 작가는 작가 모드로, 팬 · 심사 중 작가는 팬 모드로 시작한다", () => {
    const { signIn } = useSessionStore.getState();
    signIn({ ...base, role: "artist", artistReview: "approved" });
    expect(useSessionStore.getState().mode).toBe("artist");
    signIn({ ...base, role: "artist", artistReview: "pending" });
    expect(useSessionStore.getState().mode).toBe("fan");
    signIn({ ...base, role: "fan" });
    expect(useSessionStore.getState().mode).toBe("fan");
  });

  it("403 만 빈 목록으로 넘긴다", () => {
    expect(isForbidden(new ApiError({ status: 403, code: "AUTH403_02", message: "" }))).toBe(true);
    expect(isForbidden(new ApiError({ status: 500, code: "X", message: "" }))).toBe(false);
    expect(isForbidden(undefined)).toBe(false);
  });
});

describe("verifyEmailCode", () => {
  it("틀리면 서버가 센 실패 횟수를 돌려준다", async () => {
    mockedConfirm.mockRejectedValue(
      new ApiError({
        status: 400,
        code: "AUTH400_03",
        message: "",
        data: { failedAttempts: 2, maxAttempts: 5 },
      }),
    );

    await expect(verifyEmailCode("a@b.com", "123456")).resolves.toEqual({
      ok: false,
      reason: "wrong",
      failedAttempts: 2,
      maxAttempts: 5,
    });
  });

  it.each([
    ["AUTH400_10", "exhausted"],
    ["AUTH400_04", "expired"],
  ])("%s 는 %s", async (code, reason) => {
    mockedConfirm.mockRejectedValue(new ApiError({ status: 400, code, message: "" }));

    await expect(verifyEmailCode("a@b.com", "123456")).resolves.toMatchObject({ reason });
  });
});

describe("loginWithEmail", () => {
  it("성공하면 토큰을 저장한다", async () => {
    mockedLogin.mockResolvedValue(SESSION);

    const result = await loginWithEmail(" fan@test.com ", "pw1234567");

    expect(mockedLogin).toHaveBeenCalledWith({ email: "fan@test.com", password: "pw1234567" });
    expect(result).toMatchObject({ ok: true, user: { memberId: 7 } });
    expect(tokenStorage.getRefreshToken()).toBe("refresh");
  });

  it.each([
    [
      new ApiError({ status: 429, code: "AUTH429_01", message: "", retryAfterSeconds: 240 }),
      "locked",
    ],
    [new ApiError({ status: 403, code: "AUTH403_01", message: "정지" }), "suspended"],
    [new ApiError({ status: 401, code: "AUTH401_03", message: "" }), "wrong"],
    [new ApiError({ status: 400, code: "GLOBAL400", message: "email: 형식" }), "other"],
    [new ApiError({ status: 0, code: "NETWORK_ERROR", message: "" }), "network"],
  ])("에러를 화면 상태로 바꾼다 (%#)", async (error, reason) => {
    mockedLogin.mockRejectedValue(error);

    await expect(loginWithEmail("fan@test.com", "pw")).resolves.toMatchObject({
      ok: false,
      reason,
    });
  });
});

describe("logout", () => {
  it("이 기기 refreshToken 을 보내고 세션·토큰을 지운다", () => {
    tokenStorage.setTokens("access", "refresh");
    useSessionStore.getState().signIn(toSessionUser(SESSION.member, "email"));

    logout();

    expect(logoutApi).toHaveBeenCalledWith({ refreshToken: "refresh" });
    expect(tokenStorage.getRefreshToken()).toBeUndefined();
    expect(useSessionStore.getState().isLoggedIn).toBe(false);
  });
});
