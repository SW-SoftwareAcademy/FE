import {
  checkBalance,
  effectiveDivisor,
  insufficientBalanceMessage,
  parseInsufficientBalance,
  requiredUnits,
} from "@/features/web3/lib/paymentBalance";
import { ApiError } from "@/shared/api/apiError";
import { setAppLanguage } from "@/shared/i18n";

describe("안전결제 전 잔액 확인", () => {
  it("시연 나누기: 서버 demo 가 오면 그 값, null 이면 1, 아직 모르면 앱 설정값", () => {
    expect(effectiveDivisor({ amountDivisor: 100, selfServe: true }, 1)).toBe(100);
    expect(effectiveDivisor(null, 100)).toBe(1);
    expect(effectiveDivisor(undefined, 100)).toBe(100);
    expect(effectiveDivisor(undefined, 0)).toBe(1);
  });

  it("필요 금액을 최소 단위로 (시연은 1/divisor)", () => {
    expect(requiredUnits("25.00")).toBe(25_000_000n);
    expect(requiredUnits("25.00", 100)).toBe(250_000n);
    expect(requiredUnits("abc")).toBe(0n);
  });

  it("usdcBalance 가 null 이면 wallets/me/balance 로 비교한다", () => {
    const wallet = { amount: "10000000", gasAmount: "1000" };
    expect(checkBalance({ required: 25_000_000n, usdcBalance: null, wallet })).toEqual({
      shortfall: 15_000_000n,
      gasEmpty: false,
    });
    expect(checkBalance({ required: 5_000_000n, wallet })).toEqual({
      shortfall: 0n,
      gasEmpty: false,
    });
    // 서버에 저장된 잔액이 있으면 그 값을 쓴다
    expect(checkBalance({ required: 5_000_000n, usdcBalance: "1000000", wallet }).shortfall).toBe(
      4_000_000n,
    );
  });

  it("잔액을 모르면 null, 가스비가 0 이면 알려 준다", () => {
    expect(checkBalance({ required: 1n }).shortfall).toBeNull();
    expect(checkBalance({ required: 1n, wallet: { amount: "5", gasAmount: "0" } }).gasEmpty).toBe(
      true,
    );
  });
});

describe("잔액 부족 422 WEB3_422_01", () => {
  afterEach(() => setAppLanguage("ko"));

  const insufficient = new ApiError({
    status: 422,
    code: "WEB3_422_01",
    message: "insufficient",
    data: { required: "25000000", balance: "12500000" },
  });

  it("data.required · data.balance 를 읽는다", () => {
    expect(parseInsufficientBalance(insufficient)).toEqual({
      required: "25000000",
      balance: "12500000",
    });
    expect(
      parseInsufficientBalance(new ApiError({ status: 422, code: "WEB3_422_01", message: "" })),
    ).toBeNull();
    expect(
      parseInsufficientBalance(new ApiError({ status: 409, code: "WEB3_409_01", message: "" })),
    ).toBeNull();
  });

  it("필요 · 잔액을 USDC 로 보여 주고 테스트 USDC 받는 곳을 안내한다", async () => {
    const info = { required: "25000000", balance: "12500000" };
    const ko = insufficientBalanceMessage(info);
    expect(ko).toContain("필요 25 USDC · 잔액 12.5 USDC");
    expect(ko).toContain("faucet.circle.com");
    await setAppLanguage("en");
    expect(insufficientBalanceMessage(info)).toContain("Need 25 USDC · Balance 12.5 USDC");
  });
});
