import type { SurveyTier } from "@/features/survey/types";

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
