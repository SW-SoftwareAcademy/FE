import type { GoodsType } from "@/features/artist/types";
import type { SurveyTier } from "@/features/survey/types";
import type { ImageAsset } from "@/shared/types/image";

export type ArtistSurveyStatus = "open" | "closed" | "cancelled" | "converted";

export type SurveyCountry = "JP" | "US" | "PH" | "TW";

export interface SurveyCountryResponse {
  country: SurveyCountry;
  people: number;
  quantity: number;
  // 서버 운영 배송비 정책이 있는 나라인지
  shippingSupported?: boolean;
}

export interface ArtistSurvey {
  id: string;
  title: string;
  image: ImageAsset;
  // 서버 응답에 없으면 undefined
  goodsType?: GoodsType;
  tiers: SurveyTier[];
  targetAmount: number;
  maxPerPerson: number;
  deadline: string;
  createdAt: string;
  status: ArtistSurveyStatus;
  responses: SurveyCountryResponse[];
  version: number;
  allowedActions: string[];
  // 나라별 수량 × 예상 단가 참고 금액 (서버 계산)
  suggestedAmount?: number;
}

export interface SurveyRespondent {
  id: string;
  nickname: string;
  country: SurveyCountry;
  quantity: number;
}
