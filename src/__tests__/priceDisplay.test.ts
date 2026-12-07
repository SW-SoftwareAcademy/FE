import { approxDisplay, formatPriceDisplay } from "@/shared/lib/priceDisplay";

describe("서버 표시 금액(displayAmounts)", () => {
  it("통화별 표시", () => {
    expect(formatPriceDisplay({ currency: "USD", amount: 22.5 })).toBe("$22.50");
    expect(formatPriceDisplay({ currency: "JPY", amount: 2400 })).toBe("¥2,400");
    expect(formatPriceDisplay({ currency: "PHP", amount: 485.5 })).toBe("₱485.50");
    expect(formatPriceDisplay({ currency: "PHP", amount: 1215.5 })).toBe("₱1,215.50");
    expect(formatPriceDisplay({ currency: "KRW", amount: 30550 })).toContain("30,550");
    expect(formatPriceDisplay({ currency: "USD" })).toBeUndefined();
  });

  it("원화 옆 참고 금액은 외화일 때만 붙인다 (앱이 환율을 추정하지 않음)", () => {
    expect(approxDisplay({ currency: "USD", amount: 26.4 })).toBe("약 $26.40");
    expect(approxDisplay({ currency: "KRW", amount: 30550 })).toBeUndefined();
    expect(approxDisplay(undefined)).toBeUndefined();
  });
});
