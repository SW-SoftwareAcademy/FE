import type {
  CoproductionDetail,
  ShippingCountry,
  ShippingFeeTier,
} from "@/features/coproduction/types";
import type { CountryCode } from "@/shared/constants/country";
import { tr } from "@/shared/i18n";

const TAX_RATE: Partial<Record<CountryCode, number>> = { JP: 0.11, US: 0.12, PH: 0.12 };
const TAX_ROUND_UNIT = 50;
const KRW_PER_USD = 1180;

export interface BoardingEstimate {
  country: ShippingCountry;
  boatQuantity: number;
  perUnitFee: number;
  goods: number;
  bundleFee: number;
  domesticFee: number;
  tax: number;
  total: number;
  nextTier?: ShippingFeeTier;
  currentTier: ShippingFeeTier;
}

const findTier = (tiers: ShippingFeeTier[], quantity: number) =>
  [...tiers].reverse().find((tier) => quantity >= tier.minQuantity) ?? tiers[0];

export const findShippingCountry = (item: CoproductionDetail, code: CountryCode) =>
  item.shippingCountries.find((country) => country.code === code);

export const estimateBoarding = (
  item: CoproductionDetail,
  code: CountryCode,
  quantity: number,
  addToBoat = true,
): BoardingEstimate | null => {
  const country = findShippingCountry(item, code);
  if (!country) return null;

  const boatQuantity = country.quantity + (addToBoat ? quantity : 0);
  const currentTier = findTier(country.feeTiers, boatQuantity);
  const nextTier = country.feeTiers.find((tier) => tier.minQuantity > boatQuantity);
  const goods = item.price * quantity;
  const bundleFee = currentTier.fee * quantity;
  const domesticFee = quantity > 0 ? country.domesticFee : 0;
  const taxBase = goods + bundleFee + domesticFee;
  const tax = Math.ceil((taxBase * (TAX_RATE[code] ?? 0)) / TAX_ROUND_UNIT) * TAX_ROUND_UNIT;

  return {
    country,
    boatQuantity,
    perUnitFee: currentTier.fee,
    goods,
    bundleFee,
    domesticFee,
    tax,
    total: taxBase + tax,
    nextTier,
    currentTier,
  };
};

export const toApproxUsd = (won: number) =>
  tr("약 {{text}}", { text: `$${Math.round(won / KRW_PER_USD)}` });

export const toUsdc = (won: number) => (won / KRW_PER_USD).toFixed(2);

export const usdcToWon = (usdc: number) => Math.round(usdc * KRW_PER_USD);
