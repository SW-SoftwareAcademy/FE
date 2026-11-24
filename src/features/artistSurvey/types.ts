import type { GoodsType } from "@/features/artist/types";
import type { SurveyTier } from "@/features/survey/types";
import type { ImageAsset } from "@/shared/types/image";

export type ArtistSurveyStatus = "open" | "closed" | "cancelled" | "converted";

export type SurveyCountry = "JP" | "US" | "PH" | "TW";

export interface SurveyCountryResponse {
  country: SurveyCountry;
  people: number;
  quantity: number;
}

export interface ArtistSurvey {
  id: string;
  title: string;
  image: ImageAsset;
  goodsType: GoodsType;
  tiers: SurveyTier[];
  targetAmount: number;
  maxPerPerson: number;
  deadline: string;
  createdAt: string;
  status: ArtistSurveyStatus;
  responses: SurveyCountryResponse[];
}

export interface SurveyRespondent {
  id: string;
  nickname: string;
  country: SurveyCountry;
  quantity: number;
}
