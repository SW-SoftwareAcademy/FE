// 잔액 변화로 지갑 거래 기록 만들기 (localTxStore 에서 사용)
import type { WalletTx } from "@/features/wallet/types";

export interface WalletLedger {
  lastBalance?: number;
  txs: WalletTx[];
}

// USDC 소수 둘째 자리까지만 본다 (표시 단위와 같게)
const round2 = (value: number) => Math.round(value * 100) / 100;

export const toBalanceTx = (diff: number, createdAt: string, seq: number): WalletTx =>
  diff > 0
    ? {
        id: `local-${seq}`,
        kind: "charge",
        title: "테스트 USDC",
        caption: "지갑으로 받음",
        amount: diff,
        createdAt,
      }
    : {
        id: `local-${seq}`,
        kind: "payment",
        title: "공동제작 안전결제",
        caption: "예치",
        amount: diff,
        createdAt,
      };

// 예전 버전이 제목에 붙여 저장한 '충전 · '·'결제 · ' 를 뗀다 (화면이 종류를 앞에 붙임)
const OLD_PREFIX = /^(충전|결제) · /;

export const cleanLedgerTitles = (ledger: WalletLedger): WalletLedger => ({
  ...ledger,
  txs: ledger.txs.map((tx) => ({ ...tx, title: tx.title.replace(OLD_PREFIX, "") })),
});

export const nextLedger = (ledger: WalletLedger | undefined, balance: number, now: Date) => {
  const current = round2(balance);
  const previous = ledger?.lastBalance ?? 0;
  const diff = round2(current - previous);
  const txs = ledger?.txs ?? [];
  if (diff === 0) return { lastBalance: current, txs };
  const tx = toBalanceTx(diff, now.toISOString(), now.getTime());
  return { lastBalance: current, txs: [tx, ...txs] };
};
