export type WalletTxKind = "payment" | "refund" | "charge";

export interface WalletTx {
  id: string;
  kind: WalletTxKind;
  title: string;
  caption: string;
  amount: number;
  createdAt: string;
  ticketId?: string;
  // 실제 지갑 거래가 아직 확정 전이거나 실패한 경우 (없으면 완료)
  status?: "pending" | "failed";
  // 실제 지갑 거래만 (mock 은 없음)
  txHash?: string;
  explorerUrl?: string;
}
