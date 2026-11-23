import type { WalletTxKind } from "@/features/wallet/types";

export const CHARGE_PRESETS = [20, 50, 100];
export const CHARGE_FEE_RATE = 0.024;
export const CHARGE_MIN = 5;
export const CHARGE_MAX = 1000;

export const TX_LABEL: Record<WalletTxKind, string> = {
  payment: "결제",
  refund: "환불",
  charge: "충전",
};

export const TX_STATUS: Record<WalletTxKind, string> = {
  payment: "결제 완료",
  refund: "환불 완료",
  charge: "충전 완료",
};
