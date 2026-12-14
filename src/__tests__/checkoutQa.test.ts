import { toQuoteAmounts } from "@/features/coproduction/hooks/useBoardingQuote";
import { isOtherThanMe } from "@/features/settings/hooks/useUpdateLocale";
import { buyerNameError } from "@/features/ticket/lib/buyerName";
import { toCheckoutGate } from "@/features/ticket/lib/checkoutGate";

jest.mock("@/shared/lib/storage", () => ({
  zustandStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
  tokenStorage: {
    getAccessToken: () => undefined,
    getRefreshToken: () => undefined,
    setTokens: () => undefined,
    clear: () => undefined,
  },
}));

describe("카드 결제 버튼 기준 (화면 공통)", () => {
  it("승인 확인 필요(REVIEW_REQUIRED)는 서버 canPay 와 상관없이 막고 다시 확인만 한다", () => {
    for (const canPay of [true, false]) {
      expect(toCheckoutGate({ checkoutState: "REVIEW_REQUIRED", canPay })).toEqual({
        canPay: false,
        reviewing: true,
        notice: "결제 확인이 필요해 살펴보고 있어요",
      });
    }
  });

  it("승인 대기(WAITING)는 서버가 막을 때만 확인 중으로 본다", () => {
    expect(toCheckoutGate({ checkoutState: "WAITING", canPay: false })).toMatchObject({
      canPay: false,
      reviewing: true,
      notice: "카드 승인을 확인하고 있어요",
    });
    expect(toCheckoutGate({ checkoutState: "WAITING", canPay: true })).toEqual({
      canPay: true,
      reviewing: false,
      notice: undefined,
    });
  });

  it("실패는 다시 결제할 수 있고 안내를 보여 준다 · 기한 지남은 막는다", () => {
    expect(toCheckoutGate({ checkoutState: "FAILED", canPay: true })).toMatchObject({
      canPay: true,
      notice: "카드 결제가 안 됐어요 · 기한 안에 다시 결제해 주세요",
    });
    expect(toCheckoutGate({ checkoutState: "EXPIRED", canPay: false })).toMatchObject({
      canPay: false,
      reviewing: false,
      notice: "결제 기한이 지났어요",
    });
  });

  it("결제 정보가 아직 없으면 막지 않는다 (최종 판단은 결제 화면 서버 응답)", () => {
    expect(toCheckoutGate(undefined)).toEqual({ canPay: true, reviewing: false });
  });
});

describe("탑승 시트 견적", () => {
  const quote = {
    quantity: 5,
    itemAmount: 60000,
    domesticShippingFee: 3000,
    dutiesAndTaxes: 7000,
    totalAmount: 90000,
    shipping: {
      countryQuantity: 23,
      feePerUnit: 4000,
      bundleShippingFee: 20000,
      nextTierQuantity: 30,
      nextTierFeePerUnit: 3000,
      displayFeePerUnit: { currency: "JPY" as const, amount: 428 },
      displayNextTierFeePerUnit: { currency: "JPY" as const, amount: 321 },
    },
    displayAmounts: {
      itemAmount: { currency: "JPY" as const, amount: 6420 },
      bundleShippingFee: { currency: "JPY" as const, amount: 2140 },
      domesticShippingFee: { currency: "JPY" as const, amount: 321 },
      dutiesAndTaxes: { currency: "JPY" as const, amount: 749 },
      totalAmount: { currency: "JPY" as const, amount: 9630 },
    },
  };

  it("선택 수량은 최상위 quantity, 나라 누적은 countryQuantity 로 따로 둔다", () => {
    const amounts = toQuoteAmounts(quote);
    expect(amounts.quantity).toBe(5);
    expect(amounts.boatQuantity).toBe(23);
  });

  it("금액 · 개당 배송비는 서버 표시 통화 문구로 통일한다", () => {
    const amounts = toQuoteAmounts(quote);
    expect(amounts.texts).toEqual({
      goods: "¥6,420",
      bundleFee: "¥2,140",
      domesticFee: "¥321",
      tax: "¥749",
      total: "¥9,630",
    });
    expect(amounts.perUnitFeeText).toBe("¥428");
    expect(amounts.nextTierFeeText).toBe("¥321");
    expect(amounts.nextTierQuantity).toBe(30);
  });

  it("표시 금액이 없으면 문구를 비워 원화로 보여 준다", () => {
    const amounts = toQuoteAmounts({ ...quote, displayAmounts: undefined });
    expect(amounts.texts?.total).toBeUndefined();
    expect(amounts.total).toBe(90000);
  });
});

describe("표시 통화 변경 뒤 캐시", () => {
  it("내 정보만 빼고 다시 받는다", () => {
    expect(isOtherThanMe({ queryKey: ["/api/v1/members/me"] })).toBe(false);
    expect(isOtherThanMe({ queryKey: ["/api/v1/projects/7/quote", { quantity: 2 }] })).toBe(true);
    expect(isOtherThanMe({ queryKey: ["/api/v1/participations/me"] })).toBe(true);
  });
});

describe("카드 명의자 이름", () => {
  it("숫자만 넣으면 이름 형식 오류다", () => {
    expect(buyerNameError("123")).toBe("이름은 글자로만 적어 주세요");
  });
});
