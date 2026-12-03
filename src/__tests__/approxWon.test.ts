import { setAppLanguage } from "@/shared/i18n";
import { approxWon, ratePerWon, toDisplayCurrency, withApprox } from "@/shared/lib/approxWon";

// 서버 응답 모양 (원화 × rate)
const RATES = [
  { baseCurrency: "KRW", quoteCurrency: "USD", rate: "0.000757218586746796" },
  { baseCurrency: "KRW", quoteCurrency: "JPY", rate: "0.121623086409814265" },
  { baseCurrency: "KRW", quoteCurrency: "PHP", rate: "0.048524083747563956" },
];

describe("원화 옆 참고 금액", () => {
  afterEach(() => setAppLanguage("ko"));

  it("표시 환율 목록에서 통화별 환율을 고른다", () => {
    expect(ratePerWon(RATES, "USD")).toBeCloseTo(0.000757218586746796);
    expect(ratePerWon(RATES, "JPY")).toBeCloseTo(0.121623086409814265);
    expect(ratePerWon(RATES, "PHP")).toBeCloseTo(0.048524083747563956);
    expect(ratePerWon(RATES, "KRW")).toBeUndefined();
    // 반대 방향(외화 1단위당 원화)도 읽는다
    expect(ratePerWon([{ baseCurrency: "USD", quoteCurrency: "KRW", rate: "1250" }], "USD")).toBe(
      0.0008,
    );
  });

  it("통화가 없거나 목록이 비었거나 값이 이상하면 환율 없음 (앱 기본값 없음)", () => {
    expect(ratePerWon(RATES.slice(0, 1), "JPY")).toBeUndefined();
    expect(ratePerWon([], "USD")).toBeUndefined();
    expect(ratePerWon(undefined, "USD")).toBeUndefined();
    expect(
      ratePerWon([{ baseCurrency: "KRW", quoteCurrency: "USD", rate: "abc" }], "USD"),
    ).toBeUndefined();
    expect(ratePerWon([{ baseCurrency: "KRW", quoteCurrency: "USD", rate: "0" }], "USD")).toBe(
      undefined,
    );
  });

  it("원화로 보는 회원은 참고 금액을 붙이지 않는다", () => {
    expect(approxWon(14000, { currency: "KRW", ratePerWon: 1 })).toBeUndefined();
    expect(withApprox("₩14,000", undefined)).toBe("₩14,000");
  });

  it("달러 · 엔화 · 페소 표시", () => {
    expect(approxWon(14000, { currency: "USD", ratePerWon: 1 / 1400 })).toBe("약 $10");
    expect(approxWon(14000, { currency: "JPY", ratePerWon: ratePerWon(RATES, "JPY") })).toBe(
      "약 ¥1,703",
    );
    expect(approxWon(14000, { currency: "PHP", ratePerWon: ratePerWon(RATES, "PHP") })).toBe(
      "약 ₱679",
    );
    expect(withApprox("₩14,000", "약 $10")).toBe("₩14,000 · 약 $10");
  });

  it("서버 달러 값은 달러로 볼 때만 우선한다", () => {
    expect(
      approxWon(14000, { currency: "USD", ratePerWon: 1 / 1400, serverUsd: "9.85" }),
    ).toBe("약 $9.85");
    // 환율이 없어도 서버가 준 달러 값은 보여 준다
    expect(approxWon(14000, { currency: "USD", serverUsd: "9.85" })).toBe("약 $9.85");
    expect(approxWon(14000, { currency: "JPY", ratePerWon: 0.1, serverUsd: "9.85" })).toBe(
      "약 ¥1,400",
    );
  });

  it("그 통화 환율이 없으면 참고 금액을 숨긴다", () => {
    expect(approxWon(14000, { currency: "USD" })).toBeUndefined();
    expect(approxWon(14000, { currency: "JPY", ratePerWon: ratePerWon([], "JPY") })).toBe(
      undefined,
    );
    expect(approxWon(14000, { currency: "PHP", serverUsd: "9.85" })).toBeUndefined();
  });

  it("표시 통화 값은 KRW·USD·JPY·PHP 만 받는다", () => {
    expect(toDisplayCurrency("PHP")).toBe("PHP");
    expect(toDisplayCurrency("EUR")).toBeUndefined();
  });

  it("영어 화면에서는 approx. 로 보여 준다", async () => {
    await setAppLanguage("en");
    expect(approxWon(14000, { currency: "USD", ratePerWon: 1 / 1400 })).toBe("approx. $10");
  });
});
