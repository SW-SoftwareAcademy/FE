import { formatWon } from "@/shared/lib/currency";

// 서버 금액은 통화 최소 단위 (USD 센트, KRW 원). 예) USD 2428 → US$24.28
export const formatCharge = (amountMinor?: number, currency?: string) => {
  if (amountMinor === undefined) return undefined;
  if (currency === "USD") return `US$${(amountMinor / 100).toFixed(2)}`;

  return formatWon(amountMinor);
};
