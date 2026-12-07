import { setAppLanguage } from "@/shared/i18n";
import { countryApprox } from "@/shared/lib/approxWon";

// 서버 응답 모양 (원화 × rate)
const RATES = [
  { baseCurrency: "KRW", quoteCurrency: "USD", rate: "0.000757218586746796" },
  { baseCurrency: "KRW", quoteCurrency: "JPY", rate: "0.121623086409814265" },
  { baseCurrency: "KRW", quoteCurrency: "PHP", rate: "0.048524083747563956" },
];

describe("작가 화면 나라별 참고 금액", () => {
  afterEach(() => setAppLanguage("ko"));

  it("고른 나라 순서대로 그 나라 통화로 보여 준다", () => {
    expect(countryApprox(11000, ["JP", "US", "PH"], RATES)).toBe(
      "일본 약 ¥1,338 · 미국 약 $8.33 · 필리핀 약 ₱533.76",
    );
    expect(countryApprox(11000, ["PH", "JP"], RATES)).toBe("필리핀 약 ₱533.76 · 일본 약 ¥1,338");
  });

  it("한 나라면 한 개만, 같은 나라는 한 번만", () => {
    expect(countryApprox(11000, ["US"], RATES)).toBe("미국 약 $8.33");
    expect(countryApprox(11000, ["JP", "JP"], RATES)).toBe("일본 약 ¥1,338");
  });

  it("환율이 없는 나라 · 한국 등 모르는 나라는 뺀다", () => {
    expect(countryApprox(11000, ["JP", "US", "PH"], RATES.slice(1))).toBe(
      "일본 약 ¥1,338 · 필리핀 약 ₱533.76",
    );
    expect(countryApprox(11000, ["KR", "TW", "US"], RATES)).toBe("미국 약 $8.33");
  });

  it("나라가 없거나 환율이 하나도 없거나 금액이 0 이면 undefined", () => {
    expect(countryApprox(11000, [], RATES)).toBeUndefined();
    expect(countryApprox(11000, ["JP", "US"], [])).toBeUndefined();
    expect(countryApprox(11000, ["JP"], undefined)).toBeUndefined();
    expect(countryApprox(11000, ["KR"], RATES)).toBeUndefined();
    expect(countryApprox(0, ["JP"], RATES)).toBeUndefined();
    expect(countryApprox(Number.NaN, ["JP"], RATES)).toBeUndefined();
  });

  it("언어에 맞춰 나라 이름 · '약' 이 바뀐다", async () => {
    await setAppLanguage("en");
    expect(countryApprox(11000, ["JP", "US"], RATES)).toBe("Japan approx. ¥1,338 · USA approx. $8.33");
    await setAppLanguage("ja");
    expect(countryApprox(11000, ["PH"], RATES)).toBe("フィリピン 約₱533.76");
  });
});
