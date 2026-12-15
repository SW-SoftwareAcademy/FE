import { cleanLedgerTitles, nextLedger } from "@/features/wallet/lib/balanceLedger";

const now = new Date("2026-12-15T07:00:00Z");

describe("지갑 임시 거래 기록 (잔액 변화)", () => {
  it("처음 본 잔액이 0 이면 기록이 없다", () => {
    expect(nextLedger(undefined, 0, now)).toEqual({ lastBalance: 0, txs: [] });
  });

  it("잔액이 늘면 충전, 줄면 결제로 남긴다", () => {
    const charged = nextLedger({ lastBalance: 0, txs: [] }, 20, now);
    expect(charged.txs[0]).toMatchObject({
      kind: "charge",
      amount: 20,
      title: "테스트 USDC",
    });
    const paid = nextLedger(charged, 9.19, new Date(now.getTime() + 1000));
    expect(paid.txs[0]).toMatchObject({
      kind: "payment",
      amount: -10.81,
      title: "공동제작 안전결제",
    });
    expect(paid.txs).toHaveLength(2);
  });

  it("처음 본 잔액이 이미 있으면 그만큼 충전으로 남긴다", () => {
    expect(nextLedger(undefined, 20, now).txs[0]).toMatchObject({ kind: "charge", amount: 20 });
  });

  it("잔액이 그대로면 기록을 늘리지 않는다", () => {
    const ledger = { lastBalance: 20, txs: [] };
    expect(nextLedger(ledger, 20, now).txs).toBe(ledger.txs);
  });

  it("예전에 종류가 겹쳐 저장된 제목은 한 번만 남긴다", () => {
    const old = nextLedger(undefined, 20, now);
    old.txs[0] = { ...old.txs[0], title: "충전 · 테스트 USDC" };
    expect(cleanLedgerTitles(old).txs[0].title).toBe("테스트 USDC");
  });
});
