// 지갑 거래 상세 화면에 보여 줄 문구 (Figma 거래 상세 · 환불)
import { TX_LABEL, TX_STATUS } from "@/features/wallet/constants";
import type { WalletTx } from "@/features/wallet/types";
import { tr } from "@/shared/i18n";

export interface TxDetailRow {
  label: string;
  value: string;
}

const pad = (value: number) => String(value).padStart(2, "0");

// '2026.11.10 18:00'
export const formatTxDateTime = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// '0x8c41…e2f7'
export const shortTxHash = (hash: string) =>
  hash.length > 12 ? `${hash.slice(0, 6)}…${hash.slice(-4)}` : hash;

export const txStatusLabel = (tx: WalletTx) =>
  tx.status === "pending" ? "처리 중" : tx.status === "failed" ? "실패" : TX_STATUS[tx.kind];

// 거래 종류별 쉬운 안내 (충전은 없음)
const TX_GUIDE: Partial<Record<WalletTx["kind"], string>> = {
  refund: "따로 신청하지 않아도 결제한 금액 그대로 돌려드렸어요",
  payment: "작가가 물건을 보낼 때까지 안전결제로 맡아 두고 있어요",
};

export const txGuide = (tx: WalletTx) => (tx.status ? undefined : TX_GUIDE[tx.kind]);

export const txDetailRows = (tx: WalletTx): TxDetailRow[] => {
  const income = tx.amount > 0;
  return [
    { label: "내용", value: `${tr(tx.title)} ${tr(TX_LABEL[tx.kind])}` },
    { label: tx.kind === "refund" ? "이유" : "설명", value: tx.caption },
    { label: "일시", value: formatTxDateTime(tx.createdAt) },
    { label: income ? "받은 곳" : "보낸 곳", value: "내 지갑" },
    { label: "거래 번호", value: tx.txHash ? shortTxHash(tx.txHash) : tx.id.toUpperCase() },
  ].filter((row) => row.value);
};
