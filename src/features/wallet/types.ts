export type WalletTxKind = "payment" | "refund" | "charge";

export interface WalletTx {
  id: string;
  kind: WalletTxKind;
  title: string;
  caption: string;
  amount: number;
  createdAt: string;
  ticketId?: string;
}
