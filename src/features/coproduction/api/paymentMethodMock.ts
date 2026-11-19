import type { PaymentMethod } from "@/features/coproduction/types";

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: "card-4821", kind: "card", label: "카드 •••• 4821" },
  { id: "usdc-wallet", kind: "usdc", label: "USDC 지갑", balanceLabel: "42.50 USDC" },
];

export const DEFAULT_PAYMENT_METHOD_ID = PAYMENT_METHODS[0].id;
