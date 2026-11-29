import { toWalletTx } from "@/features/wallet/lib/toWalletTx";
import { describeEscrow } from "@/features/web3/lib/escrowText";
import type { WalletActivity } from "@/features/web3/api/walletApi";
import { formatUnits, parseUnits, unitsToDisplayNumber } from "@/features/web3/lib/usdcUnits";

const activity = (overrides: Partial<WalletActivity>): WalletActivity => ({
  txHash: "0xabc",
  kind: "DEPOSIT",
  direction: "OUT",
  orderId: "0xorder",
  participationId: 42,
  amount: "12500000",
  status: "CONFIRMED",
  createdAt: "2026-11-29T05:00:00Z",
  explorerUrl: "https://sepolia.basescan.org/tx/0xabc",
  ...overrides,
});

describe("USDC 단위 (소수 6자리, bigint)", () => {
  it("최소 단위 문자열을 사람이 읽는 값으로 바꾼다", () => {
    expect(formatUnits("12500000")).toBe("12.5");
    expect(formatUnits("1")).toBe("0.000001");
    expect(formatUnits("100000000")).toBe("100");
    expect(formatUnits("-2500000")).toBe("-2.5");
    expect(formatUnits("abc")).toBe("0");
  });

  it("입력 금액을 최소 단위 bigint 로 바꾼다 (부동소수 계산 없음)", () => {
    expect(parseUnits("12.5")).toBe(12_500_000n);
    expect(parseUnits("0.1")).toBe(100_000n);
    expect(parseUnits("1.1234567")).toBe(1_123_456n);
    expect(() => parseUnits("1,000")).toThrow();
  });

  it("표시용 숫자로만 바꾼다", () => {
    expect(unitsToDisplayNumber("12500000")).toBe(12.5);
  });
});

describe("지갑 거래 기록 변환", () => {
  it("예치는 결제(−)로, 뱃표로 이동할 수 있게 ticketId 를 붙인다", () => {
    expect(toWalletTx(activity({}), 0)).toEqual({
      id: "0xabc",
      kind: "payment",
      title: "공동제작 안전결제",
      caption: "예치 · 뱃표 No.42",
      amount: -12.5,
      createdAt: "2026-11-29T05:00:00Z",
      ticketId: "42",
      status: undefined,
    });
  });

  it("환불은 환불(+), 받은 이체는 충전(+), 대기 중이면 처리 중", () => {
    expect(toWalletTx(activity({ kind: "REFUND", direction: "IN" }), 0)).toMatchObject({
      kind: "refund",
      amount: 12.5,
    });
    expect(
      toWalletTx(
        activity({
          kind: "TRANSFER",
          direction: "IN",
          participationId: null,
          amount: "20000000",
          status: "PENDING",
          txHash: null,
        }),
        3,
      ),
    ).toMatchObject({ id: "pending-3", kind: "charge", amount: 20, status: "pending" });
  });

  it("구매확정 · 신고처럼 잔액이 안 바뀌는 거래는 지갑 기록에서 뺀다", () => {
    expect(toWalletTx(activity({ kind: "RELEASE", direction: "NONE" }), 0)).toBeNull();
    expect(toWalletTx(activity({ kind: "DISPUTE", direction: "NONE" }), 0)).toBeNull();
  });
});

describe("안전결제 안내 문구", () => {
  const base = {
    orderId: "0x1",
    amount: "12500000",
    shipDeadline: "2026-12-31T14:59:59.000Z",
    pending: null,
    transactions: [],
    nextActions: [],
  };

  it("상태별 문구와 금액 · 발송 기한", () => {
    expect(describeEscrow({ ...base, state: "FUNDED" })).toEqual([
      "안전결제로 보관 중이에요",
      "12.5 USDC · 작가가 12월 31일까지 발송하지 않으면 환불받을 수 있어요",
    ]);
    expect(describeEscrow({ ...base, state: "REFUNDED" })?.[1]).toBe(
      "12.5 USDC가 내 지갑으로 돌아왔어요",
    );
    expect(describeEscrow({ ...base, state: "NONE" })).toBeNull();
  });

  it("체인 확인 전이면 처리 중 문구가 먼저", () => {
    expect(
      describeEscrow({
        ...base,
        state: "CREATED",
        pending: { kind: "DEPOSIT", challengeId: "c1", txHash: null },
      })?.[0],
    ).toBe("결제를 블록체인에서 확인하고 있어요");
  });
});
