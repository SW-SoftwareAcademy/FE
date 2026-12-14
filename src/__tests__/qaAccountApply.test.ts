import { portfolioUrlError, toApplyErrorMessage } from "@/features/artistApply/lib/portfolioUrl";
import { pickArtistName } from "@/features/artistMode/hooks/useArtistIdentity";
import { loginWithEmail } from "@/features/auth/api/loginApi";
import { sendResetMail } from "@/features/auth/api/passwordResetApi";
import { describeSuspension, parseSuspension } from "@/features/auth/lib/suspension";
import { ApiError } from "@/shared/api/apiError";
import { login, requestPasswordReset } from "@/shared/api/generated/auth/auth";
import { setAppLanguage } from "@/shared/i18n";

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
  logout: jest.fn(() => Promise.resolve()),
  requestPasswordReset: jest.fn(),
  resetPassword: jest.fn(),
  verifyPasswordResetToken: jest.fn(),
}));

// 화면 훅이 쓰는 생성 API 는 순수 함수 테스트에 필요 없다
jest.mock("@/shared/api/generated/artist/artist", () => ({ useGetArtist: jest.fn() }));
jest.mock("@/shared/api/generated/member/member", () => ({ useGetMe: jest.fn() }));
jest.mock("@/features/artistHome/hooks/useArtistHomeQuery", () => jest.fn());

const SUSPENDED = {
  accountStatus: "SUSPENDED",
  reason: "이용 정책 안내",
  suspendedUntil: "2026-12-20T12:00:00",
  indefinite: false,
};

describe("정지 계정 안내 (QA #177)", () => {
  afterEach(() => setAppLanguage("ko"));

  it("accountStatus=SUSPENDED 일 때만 정지 정보로 본다", () => {
    expect(parseSuspension(SUSPENDED)).toEqual({
      reason: "이용 정책 안내",
      suspendedUntil: "2026-12-20T12:00:00",
      indefinite: false,
    });
    expect(parseSuspension(undefined)).toBeUndefined();
    expect(parseSuspension({ accountStatus: "WITHDRAWN" })).toBeUndefined();
  });

  it("사유·기한·문의 방법을 안내하고, 무기한·사유 없음도 다룬다", async () => {
    expect(describeSuspension(parseSuspension(SUSPENDED)!)).toBe(
      "사유: 이용 정책 안내\n기간: 2026.12.20까지\n문의: 고객센터에서 도움을 받을 수 있어요",
    );
    const indefinite = parseSuspension({
      accountStatus: "SUSPENDED",
      reason: null,
      suspendedUntil: null,
      indefinite: true,
    })!;
    expect(describeSuspension(indefinite)).toBe(
      "기간: 무기한\n문의: 고객센터에서 도움을 받을 수 있어요",
    );
    await setAppLanguage("ja");
    expect(describeSuspension(indefinite)).toBe(
      "期間: 無期限\nお問い合わせ: カスタマーセンターでサポートを受けられます",
    );
  });

  it("로그인 403 응답을 정지 안내와 다른 이용 불가로 나눈다", async () => {
    jest
      .mocked(login)
      .mockRejectedValueOnce(
        new ApiError({ status: 403, code: "AUTH403_01", message: "정지", data: SUSPENDED }),
      );
    await expect(loginWithEmail("fan@test.com", "pw")).resolves.toMatchObject({
      reason: "suspended",
      suspension: { reason: "이용 정책 안내" },
    });

    jest
      .mocked(login)
      .mockRejectedValueOnce(new ApiError({ status: 403, code: "AUTH403_01", message: "탈퇴" }));
    const other = await loginWithEmail("fan@test.com", "pw");
    expect(other).toMatchObject({ reason: "suspended", message: "탈퇴" });
    expect(other).toHaveProperty("suspension", undefined);
  });
});

describe("비밀번호 찾기는 가입 여부를 드러내지 않는다 (QA #181)", () => {
  it.each(["AUTH404_01", "AUTH409_06"])("%s 도 접수 성공으로 다룬다", async (code) => {
    jest
      .mocked(requestPasswordReset)
      .mockRejectedValueOnce(new ApiError({ status: 404, code, message: "" }));
    await expect(sendResetMail("fan@test.com")).resolves.toEqual({ ok: true });
  });
});

describe("작가 신청 포트폴리오 주소 (QA #297·299·306)", () => {
  afterEach(() => setAppLanguage("ko"));

  it("http·https 와 도메인 끝이 있는 주소만 통과시킨다", () => {
    expect(portfolioUrlError("")).toBeUndefined();
    expect(portfolioUrlError("https://example.com")).toBeUndefined();
    expect(portfolioUrlError("https://www.behance.net/me?tab=1")).toBeUndefined();
    expect(portfolioUrlError("http://my.site.co.kr:8080/works")).toBeUndefined();
    expect(portfolioUrlError("https://example")).toBeDefined();
    expect(portfolioUrlError("example.com")).toBeDefined();
    expect(portfolioUrlError("https://exa mple.com")).toBeDefined();
  });

  it("서버 필드명·원문 대신 지금 언어 문구를 쓴다", async () => {
    const error = new ApiError({
      status: 400,
      code: "GLOBAL400",
      message: "portfolioUrl: HTTP 또는 HTTPS 주소를 입력해 주세요.",
    });
    expect(toApplyErrorMessage(error)).toBe("https://example.com 처럼 전체 주소를 입력해 주세요");
    await setAppLanguage("ja");
    expect(toApplyErrorMessage(error)).toBe(
      "https://example.com のように完全なアドレスを入力してください",
    );
    expect(
      toApplyErrorMessage(new ApiError({ status: 409, code: "X", message: "이미 신청했어요" })),
    ).toBeUndefined();
  });
});

describe("작가 모드 카드 이름 (QA #310)", () => {
  it("작가 프로필 name 을 쓰고 팬 닉네임으로 대신하지 않는다", () => {
    expect(pickArtistName({ profileName: "QAhanaS", role: "fan", sessionName: "hana" })).toBe(
      "QAhanaS",
    );
    expect(pickArtistName({ role: "fan", sessionName: "hana" })).toBeUndefined();
    expect(pickArtistName({ appliedName: "하나", role: "fan", sessionName: "hana" })).toBe("하나");
  });
});
