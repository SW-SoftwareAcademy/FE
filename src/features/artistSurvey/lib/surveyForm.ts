import type { GoodsType } from "@/features/artist/types";
import { DEFAULT_TIER_QUANTITIES } from "@/features/artistSurvey/constants";

export interface TierDraft {
  quantity: string;
  price: string;
}

export interface SurveyFormDraft {
  photos: string[];
  title: string;
  goodsType?: GoodsType;
  tiers: TierDraft[];
  targetAmount: string;
  maxPerPerson: string;
  deadline?: string;
}

export const emptySurveyDraft = (): SurveyFormDraft => ({
  photos: [],
  title: "",
  tiers: DEFAULT_TIER_QUANTITIES.map((quantity) => ({ quantity: String(quantity), price: "" })),
  targetAmount: "",
  maxPerPerson: "",
});

export const onlyDigits = (value: string) => value.replace(/[^0-9]/g, "").replace(/^0+(?=\d)/, "");

export const withComma = (digits: string) => (digits ? Number(digits).toLocaleString("ko-KR") : "");

export const ZERO_PRICE_ERROR = "단가는 0원보다 커야 해요";

export const tierErrors = (tiers: TierDraft[]) =>
  tiers.map((tier, index) => {
    // 서버는 양수 단가만 받는다 (0원 입력 즉시 안내)
    if (tier.price !== "" && Number(tier.price) <= 0) return ZERO_PRICE_ERROR;
    if (index === 0) return undefined;
    const prev = tiers[index - 1];
    if (tier.quantity && prev.quantity && Number(tier.quantity) <= Number(prev.quantity)) {
      return "수량은 윗줄보다 많아야 해요";
    }
    if (tier.price && prev.price && Number(tier.price) >= Number(prev.price)) {
      return "단가는 윗줄보다 낮아야 해요";
    }
    return undefined;
  });

export const isSurveyDraftValid = (draft: SurveyFormDraft) =>
  draft.photos.length > 0 &&
  draft.title.trim().length > 0 &&
  // 제목은 100자까지 (서버 검증과 같음)
  draft.title.trim().length <= 100 &&
  draft.goodsType !== undefined &&
  draft.tiers.every((tier) => Number(tier.quantity) > 0 && Number(tier.price) > 0) &&
  tierErrors(draft.tiers).every((error) => !error) &&
  Number(draft.targetAmount) > 0 &&
  Number(draft.maxPerPerson) > 0 &&
  draft.deadline !== undefined;

export const isSurveyDraftDirty = (draft: SurveyFormDraft, initial: SurveyFormDraft) =>
  JSON.stringify(draft) !== JSON.stringify(initial);
