// 원화 금액 옆에 붙이는 참고 금액 (국가·언어·통화 설정의 표시 통화 기준).
// 화면 표시용 어림값이라 결제·정산 계산에는 쓰지 않는다
import type { ExchangeRatesRegistrationRate } from "@/shared/api/generated/model";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { tr } from "@/shared/i18n";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";

export type DisplayCurrency = "KRW" | "USD" | "JPY" | "PHP";

const SYMBOL: Record<Exclude<DisplayCurrency, "KRW">, string> = { USD: "$", JPY: "¥", PHP: "₱" };

// 서버 표시 환율 목록(displayExchangeRates)에서 그 통화의 '원화 1원당' 값.
// 서버는 KRW→외화(원화 × rate)로 주고, 반대 방향(외화 1단위당 원화)도 읽는다.
// 목록에 없거나 값이 이상하면 undefined → 참고 금액을 숨긴다 (앱 기본 환율 없음)
export const ratePerWon = (
  rates: ExchangeRatesRegistrationRate[] | null | undefined,
  currency: DisplayCurrency,
) => {
  if (currency === "KRW") return undefined;
  for (const rate of rates ?? []) {
    const value = Number(rate.rate);
    if (!Number.isFinite(value) || value <= 0) continue;
    if (rate.baseCurrency === "KRW" && rate.quoteCurrency === currency) return value;
    if (rate.baseCurrency === currency && rate.quoteCurrency === "KRW") return 1 / value;
  }
  return undefined;
};

export const toDisplayCurrency = (value?: string | null): DisplayCurrency | undefined =>
  value === "KRW" || value === "USD" || value === "JPY" || value === "PHP" ? value : undefined;

// 앱이 환산한 값은 정수로 반올림("$10", "¥1,216", "₱485"), 서버가 준 문자열은 그대로
const amountText = (currency: Exclude<DisplayCurrency, "KRW">, amount: number | string) =>
  `${SYMBOL[currency]}${typeof amount === "number" ? Math.round(amount).toLocaleString("en-US") : amount}`;

// 원화 → "약 $25" / "약 ¥2,400" / "약 ₱700". 원화로 보는 회원이면 붙이지 않는다(undefined).
// 서버가 준 달러 값(serverUsd)은 달러로 볼 때만 쓰고, 그 통화 환율이 없으면 숨긴다
export const approxWon = (
  won: number,
  options: { currency: DisplayCurrency; ratePerWon?: number; serverUsd?: number | string | null },
) => {
  const { currency, serverUsd } = options;
  if (currency === "KRW") return undefined;
  if (currency === "USD" && serverUsd !== undefined && serverUsd !== null && serverUsd !== "")
    return tr("약 {{text}}", { text: amountText(currency, serverUsd) });
  if (!options.ratePerWon) return undefined;
  return tr("약 {{text}}", { text: amountText(currency, won * options.ratePerWon) });
};

// 도착 나라 → 그 나라 팬이 보는 통화 (한국 등 모르는 나라는 없음)
const COUNTRY_CURRENCY: Partial<Record<string, Exclude<DisplayCurrency, "KRW">>> = {
  JP: "JPY",
  US: "USD",
  PH: "PHP",
};

// 작가 화면용: 원화 → "일본 약 ¥1,343 · 미국 약 $7.50 · 필리핀 약 ₱430.20".
// 고른 나라 순서대로, 환율이 없는 나라는 빼고, 하나도 없으면 undefined
export const countryApprox = (
  won: number,
  countries: readonly string[],
  rates: ExchangeRatesRegistrationRate[] | null | undefined,
) => {
  if (!Number.isFinite(won) || won <= 0) return undefined;
  const items = [...new Set(countries)].flatMap((code) => {
    const currency = COUNTRY_CURRENCY[code];
    if (!currency) return [];
    const rate = ratePerWon(rates, currency);
    // 팬 화면의 서버 표시 금액과 같은 모양으로 ("$7.50", "¥1,343", "₱430.20")
    const text = rate ? formatPriceDisplay({ currency, amount: won * rate }) : undefined;
    return text ? [`${tr(COUNTRY_LABEL[code as CountryCode])} ${tr("약 {{text}}", { text })}`] : [];
  });
  return items.length > 0 ? items.join(" · ") : undefined;
};

// "₩30,000 · 약 $25" (참고 금액이 없으면 원화만)
export const withApprox = (wonText: string, approx?: string) =>
  approx ? `${wonText} · ${approx}` : wonText;
