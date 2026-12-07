import { formatWon } from "@/shared/lib/currency";
import type { Survey, SurveyTier } from "@/features/survey/types";
import { tr } from "@/shared/i18n";

// 1인 최대 수량이 없으면 서버 검증에 맡긴다
export const NO_LIMIT = 99;

export const maxPerPersonLabel = (survey: Pick<Survey, "maxPerPerson">) =>
  survey.maxPerPerson ? tr("1인 최대 {{n}}개", { n: survey.maxPerPerson }) : tr("1인 제한 없음");

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export const getTierFill = (tiers: SurveyTier[], quantity: number) =>
  tiers.map((tier, index) => {
    const start = index === 0 ? 0 : tiers[index - 1].minQuantity;

    return clamp((quantity - start) / (tier.minQuantity - start));
  });

export const getCurrentTierIndex = (tiers: SurveyTier[], quantity: number) =>
  tiers.reduce((current, tier, index) => (quantity >= tier.minQuantity ? index : current), -1);

export const getCurrentPrice = (tiers: SurveyTier[], quantity: number) =>
  tiers[Math.max(0, getCurrentTierIndex(tiers, quantity))].price;

// 구간 가격 문구: 서버 표시 통화 값이 있으면 그것, 없으면 원화
export const tierPriceText = (tier: SurveyTier) => tier.priceText ?? formatWon(tier.price);

export const getCurrentPriceText = (tiers: SurveyTier[], quantity: number) =>
  tierPriceText(tiers[Math.max(0, getCurrentTierIndex(tiers, quantity))]);
