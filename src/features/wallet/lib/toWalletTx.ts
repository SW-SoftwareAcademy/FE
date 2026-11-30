// 지갑 거래 내역(Web3 API) → 지갑 화면의 거래 기록 형태
import type { WalletActivity } from "@/features/web3/api/walletApi";
import { unitsToDisplayNumber } from "@/features/web3/lib/usdcUnits";
import type { WalletTx } from "@/features/wallet/types";
import { tr } from "@/shared/i18n";

const TX_STATUS: Record<WalletActivity["status"], WalletTx["status"]> = {
  PENDING: "pending",
  CONFIRMED: undefined,
  FAILED: "failed",
};

// 구매자 잔액이 바뀌지 않는 구매확정 · 신고는 지갑 기록에서 빼고 뱃표에서 보여 준다
export const toWalletTx = (activity: WalletActivity, index: number): WalletTx | null => {
  if (activity.direction === "NONE") return null;
  const amount = unitsToDisplayNumber(activity.amount);
  const signed = activity.direction === "IN" ? amount : -amount;
  const ticketId = activity.participationId ? String(activity.participationId) : undefined;
  const id = activity.txHash ?? `pending-${index}`;
  const status = TX_STATUS[activity.status];
  const chain = {
    txHash: activity.txHash ?? undefined,
    explorerUrl: activity.explorerUrl ?? undefined,
  };

  if (activity.kind === "DEPOSIT") {
    return {
      id,
      kind: "payment",
      title: "공동제작 안전결제",
      caption: ticketId ? tr("예치 · 뱃표 No.{{id}}", { id: ticketId }) : "예치",
      amount: signed,
      createdAt: activity.createdAt,
      ticketId,
      status,
      ...chain,
    };
  }
  if (activity.kind === "REFUND") {
    return {
      id,
      kind: "refund",
      title: "공동제작 안전결제",
      caption: ticketId ? tr("환불 · 뱃표 No.{{id}}", { id: ticketId }) : "환불",
      amount: signed,
      createdAt: activity.createdAt,
      ticketId,
      status,
      ...chain,
    };
  }
  return {
    id,
    kind: activity.direction === "IN" ? "charge" : "payment",
    title: activity.direction === "IN" ? "테스트 USDC" : "지갑에서 보냄",
    caption: activity.direction === "IN" ? "지갑으로 받음" : "다른 지갑으로 보냄",
    amount: signed,
    createdAt: activity.createdAt,
    status,
    ...chain,
  };
};
