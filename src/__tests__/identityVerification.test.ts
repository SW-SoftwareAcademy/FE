import {
  identityErrorMessage,
  toIdentityView,
} from "@/features/artistAccount/lib/identityVerification";
import { ApiError } from "@/shared/api/apiError";
import { setAppLanguage } from "@/shared/i18n";

const apiError = (code: string, message = "서버 문구") =>
  new ApiError({ status: 409, code, message });

describe("작가 본인인증 상태 → 화면", () => {
  it("응답 전에는 불러오는 중", () => {
    expect(toIdentityView(undefined)).toEqual({ kind: "loading" });
  });

  it("인증한 이름과 날짜(KST)를 보여 준다", () => {
    expect(
      toIdentityView({
        available: true,
        verified: true,
        verifiedName: " 홍길동 ",
        verifiedAt: "2026-12-02T16:00:00Z",
      }),
    ).toEqual({ kind: "verified", name: "홍길동", dateLabel: "2026년 12월 3일" });
  });

  it("인증했으면 설정이 빠져도 이름을 보여 준다", () => {
    expect(toIdentityView({ available: false, verified: true, verifiedName: "홍길동" }).kind).toBe(
      "verified",
    );
  });

  it("available=false 면 준비 중", () => {
    expect(toIdentityView({ available: false, verified: false })).toEqual({
      kind: "unavailable",
    });
  });

  it("대기 중인 거래가 있으면 이어서 확인", () => {
    expect(
      toIdentityView({ available: true, verified: false, pendingVerificationId: "iv-1" }),
    ).toEqual({ kind: "pending", pendingId: "iv-1" });
  });

  it("아무것도 없으면 시작", () => {
    expect(toIdentityView({ available: true, verified: false }).kind).toBe("start");
  });
});

describe("작가 본인인증 오류 문구", () => {
  afterEach(() => setAppLanguage("ko"));

  it("코드별 안내", () => {
    expect(identityErrorMessage(apiError("ARTIST409_60"), "x")).toContain("끝까지 진행");
    expect(identityErrorMessage(apiError("ARTIST409_61"), "x")).toContain("다시 인증");
    expect(identityErrorMessage(apiError("ARTIST409_62"), "x")).toContain("고객센터");
    expect(identityErrorMessage(apiError("ARTIST404_60"), "x")).toContain("내가 시작한");
    expect(identityErrorMessage(apiError("ARTIST503_60"), "x")).toContain("준비하고 있어요");
  });

  it("모르는 코드는 서버 문구 → 기본 문구", () => {
    expect(identityErrorMessage(apiError("ARTIST400"), "기본")).toBe("서버 문구");
    expect(identityErrorMessage(apiError("ARTIST400", ""), "기본")).toBe("기본");
    expect(
      identityErrorMessage(new ApiError({ status: 0, code: "NETWORK_ERROR", message: "" }), "기본"),
    ).toBe("네트워크 연결을 확인해 주세요");
  });

  it("영어로 바뀐다", async () => {
    await setAppLanguage("en");
    expect(identityErrorMessage(apiError("ARTIST409_61"), "x")).toBe(
      "Verification failed or expired · Please start again",
    );
  });
});
