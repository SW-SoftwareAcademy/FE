import type { PaymentMethod } from "@/features/coproduction/types";

export const CARD_ID = "card-4821";
export const WALLET_ID = "usdc-wallet";

const WALLET_BALANCE = 42.5;

export const MOCK_WALLET: PaymentMethod = {
  id: WALLET_ID,
  kind: "usdc",
  label: "USDC 지갑",
  balance: WALLET_BALANCE,
  balanceLabel: `${WALLET_BALANCE.toFixed(2)} USDC`,
  address: "0x3f2a…91bd",
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: CARD_ID, kind: "card", label: "카드 •••• 4821", brand: "VISA", expiryLabel: "2028.06" },
  {
    id: "card-1093",
    kind: "card",
    label: "카드 •••• 1093",
    brand: "Mastercard",
    expiryLabel: "2027.03",
  },
  MOCK_WALLET,
];

// 실제 서버: 저장된 카드가 없고 결제할 때 카드 정보를 입력한다 (단건 결제)
export const LIVE_CARD: PaymentMethod = { id: "card-any", kind: "card", label: "카드 결제" };

export const NEW_WALLET: PaymentMethod = {
  ...MOCK_WALLET,
  balance: 0,
  balanceLabel: "0.00 USDC",
  address: "0x8c41…2e7a",
};
