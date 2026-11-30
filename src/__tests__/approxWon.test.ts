import { setAppLanguage } from "@/shared/i18n";
import { approxWon, DEFAULT_KRW_PER_USD, krwPerUsd, withApprox } from "@/shared/lib/approxWon";

describe("원화 옆 참고 금액", () => {
  afterEach(() => setAppLanguage("ko"));

  it("서버 표시 환율을 두 방향 모두 읽고, 없으면 앱 기본값", () => {
    expect(krwPerUsd({ baseCurrency: "USD", quoteCurrency: "KRW", rate: "1400" })).toBe(1400);
    expect(krwPerUsd({ baseCurrency: "KRW", quoteCurrency: "USD", rate: "0.0008" })).toBe(1250);
    expect(krwPerUsd(null)).toBe(DEFAULT_KRW_PER_USD);
    expect(krwPerUsd({ baseCurrency: "USD", quoteCurrency: "KRW", rate: "abc" })).toBe(
      DEFAULT_KRW_PER_USD,
    );
  });

  it("원화로 보는 회원은 참고 금액을 붙이지 않는다", () => {
    expect(approxWon(14000, { currency: "KRW", krwPerUsd: 1400 })).toBeUndefined();
    expect(withApprox("₩14,000", undefined)).toBe("₩14,000");
  });

  it("달러 · 엔화(서버 엔화 환율 전까지 달러) 표시, 서버 달러 값 우선", () => {
    expect(approxWon(14000, { currency: "USD", krwPerUsd: 1400 })).toBe("약 $10");
    expect(approxWon(14000, { currency: "JPY", krwPerUsd: 1400 })).toBe("약 $10");
    expect(approxWon(14000, { currency: "USD", krwPerUsd: 1400, serverUsd: "9.85" })).toBe(
      "약 $9.85",
    );
    expect(withApprox("₩14,000", "약 $10")).toBe("₩14,000 · 약 $10");
  });

  it("영어 화면에서는 approx. 로 보여 준다", async () => {
    await setAppLanguage("en");
    expect(approxWon(14000, { currency: "USD", krwPerUsd: 1400 })).toBe("approx. $10");
  });
});
