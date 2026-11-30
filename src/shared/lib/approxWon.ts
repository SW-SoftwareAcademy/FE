// 원화 금액 옆에 붙이는 참고 금액 (국가·언어·통화 설정의 표시 통화 기준).
// 화면 표시용 어림값이라 결제·정산 계산에는 쓰지 않는다
import type { ExchangeRatesRegistrationRate } from "@/shared/api/generated/model";
import { tr } from "@/shared/i18n";

export type DisplayCurrency = "KRW" | "USD" | "JPY";

// 서버 표시 환율이 아직 없을 때만 쓰는 앱 기본값
export const DEFAULT_KRW_PER_USD = 1180;

// 서버 표시 환율 → 1달러당 원화. USD/KRW(1달러=1,400원)와 KRW/USD(1원=0.0007달러) 둘 다 읽는다
export const krwPerUsd = (rate?: ExchangeRatesRegistrationRate | null) => {
  const value = Number(rate?.rate);
  if (!rate || !Number.isFinite(value) || value <= 0) return DEFAULT_KRW_PER_USD;
  if (rate.baseCurrency === "USD" && rate.quoteCurrency === "KRW") return value;
  if (rate.baseCurrency === "KRW" && rate.quoteCurrency === "USD") return 1 / value;
  return DEFAULT_KRW_PER_USD;
};

export const toDisplayCurrency = (value?: string | null): DisplayCurrency | undefined =>
  value === "KRW" || value === "USD" || value === "JPY" ? value : undefined;

const usdText = (usd: number | string) => `$${typeof usd === "number" ? Math.round(usd) : usd}`;

// 원화 → "약 $25". 원화로 보는 회원이면 붙이지 않는다(undefined).
// 엔화 표시 환율은 서버에 아직 없어 달러로 보여 준다. 서버가 준 달러 값(serverUsd)이 있으면 그 값을 쓴다
export const approxWon = (
  won: number,
  options: { currency: DisplayCurrency; krwPerUsd: number; serverUsd?: number | string | null },
) => {
  if (options.currency === "KRW") return undefined;
  const usd =
    options.serverUsd !== undefined && options.serverUsd !== null && options.serverUsd !== ""
      ? options.serverUsd
      : won / options.krwPerUsd;
  return tr("약 {{text}}", { text: usdText(usd) });
};

// "₩30,000 · 약 $25" (참고 금액이 없으면 원화만)
export const withApprox = (wonText: string, approx?: string) =>
  approx ? `${wonText} · ${approx}` : wonText;
