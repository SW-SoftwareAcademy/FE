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
  return `${SYMBOL[price.currency] ?? `${price.currency} `}${price.amount.toFixed(2)}`;
};

// 원화 금액 옆에 붙이는 참고 금액. 원화로 보는 사용자면 따로 붙이지 않는다
export const approxDisplay = (price?: PriceDisplay | null) => {
  if (!price || price.currency === "KRW") return undefined;
  const text = formatPriceDisplay(price);
  return text ? tr("약 {{text}}", { text }) : undefined;
};
