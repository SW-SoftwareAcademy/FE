import type { ImageAsset } from "@/shared/types/image";

export type SurveyStatus = "open" | "opened" | "cancelled";

export interface SurveyTier {
  minQuantity: number;
  price: number;
}

export interface SurveyCountryResponse {
  label: string;
  quantity: number;
  isMine: boolean;
}

export interface SurveySpec {
  label: string;
  value: string;
}

export interface Survey {
  id: string;
  status: SurveyStatus;
  artistId: string;
  artistName: string;
  title: string;
  description: string;
  image: ImageAsset;
  cardImage: ImageAsset;
  deadlineDate: string;
  dDay: number;
  baseRespondentCount: number;
  baseQuantity: number;
  tiers: SurveyTier[];
  countryResponses: SurveyCountryResponse[];
  specs: SurveySpec[];
  maxPerPerson: number;
  myCountryLabel: string;
  proposerName?: string;
  openedGoal?: number;
  artistMessage?: string;
}
