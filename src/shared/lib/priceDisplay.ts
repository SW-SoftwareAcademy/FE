import { tr } from "@/shared/i18n";
// 서버가 계산한 사용자 통화 참고 금액(displayAmounts)을 화면 문구로.
// 앱은 환율을 추정하지 않는다 — 서버 값이 없을 때만 예전 방식(앱 환산)으로 대신한다.
import type { PriceDisplay } from "@/shared/api/generated/model";
import { formatWon } from "@/shared/lib/currency";

const SYMBOL: Record<string, string> = { USD: "$", JPY: "¥", PHP: "₱" };

// { currency: "USD", amount: 22.5 } → "$22.50", PHP → "₱22.50", JPY → "¥2,400", KRW → "₩30,550"
export const formatPriceDisplay = (price?: PriceDisplay | null) => {
  if (price?.amount === undefined || price.amount === null || !price.currency) return undefined;
  if (price.currency === "KRW") return formatWon(price.amount);
  if (price.currency === "JPY")
    return `${SYMBOL.JPY}${Math.round(price.amount).toLocaleString("en-US")}`;
  const value = price.amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${SYMBOL[price.currency] ?? `${price.currency} `}${value}`;
};

// 서버 표시 금액 × 수량 문구 (내 몫 배송비)
export const formatPriceTimes = (price: PriceDisplay | null | undefined, n: number) =>
  typeof price?.amount === "number"
    ? formatPriceDisplay({ ...price, amount: price.amount * n })
    : undefined;

// 목표까지 남은 금액 문구 (서버 표시 금액끼리 뺀다). 통화가 다르거나 값이 없으면 undefined
export const formatPriceLeft = (goal?: PriceDisplay | null, funded?: PriceDisplay | null) =>
  typeof goal?.amount === "number" &&
  typeof funded?.amount === "number" &&
  goal.currency === funded.currency
    ? formatPriceDisplay({ ...goal, amount: Math.max(0, goal.amount - funded.amount) })
    : undefined;

// 원화 금액 옆에 붙이는 참고 금액. 원화로 보는 사용자면 따로 붙이지 않는다
export const approxDisplay = (price?: PriceDisplay | null) => {
  if (!price || price.currency === "KRW") return undefined;
  const text = formatPriceDisplay(price);
  return text ? tr("약 {{text}}", { text }) : undefined;
};
