import type { WalletTx } from "@/features/wallet/types";

export const WALLET_TXS: WalletTx[] = [
  {
    id: "tx-hanbok",
    kind: "payment",
    title: "한복 소녀 엽서 세트",
    caption: "공동제작 출항 · No.12",
    amount: -9,
    createdAt: "2026-11-13T10:00:00",
  },
  {
    id: "tx-talchum",
    kind: "refund",
    title: "탈춤 캐릭터 배지",
    caption: "모집 실패 · 결제 미달",
    amount: 12,
    createdAt: "2026-11-10T15:00:00",
  },
  {
    id: "tx-charge-1110",
    kind: "charge",
    title: "Visa •••• 4821",
    caption: "카드로 충전",
    amount: 50,
    createdAt: "2026-11-10T09:00:00",
  },
  {
    id: "tx-norigae",
    kind: "payment",
    title: "노리개 매듭 키링",
    caption: "공동제작 출항 · No.3",
    amount: -10.5,
    createdAt: "2026-10-31T12:00:00",
    ticketId: "cp-norigae-keyring",
  },
];
