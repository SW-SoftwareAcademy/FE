import type { PriceRange } from "@/features/proposal/types";

export const MESSAGE_MAX_LENGTH = 200;
export const CUSTOM_ARTWORK_ID = "custom";
// 작품 직접 입력 최대 길이 (서버 referenceText 100자)
export const REFERENCE_TEXT_MAX_LENGTH = 100;

export const PRICE_RANGE_LABEL: Record<PriceRange, string> = {
  under5: "$5 이하",
  from5to15: "$5~15",
  over15: "$15 이상",
};
