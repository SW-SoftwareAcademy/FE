import type { SurveyCountry } from "@/features/artistSurvey/types";

export const SURVEY_COUNTRY_LABEL: Record<SurveyCountry, string> = {
  JP: "일본",
  US: "미국",
  PH: "필리핀",
  TW: "대만",
};

export const SHIPPING_COUNTRIES: SurveyCountry[] = ["JP", "US", "PH"];

export const LOW_RESPONSE_PEOPLE = 5;

export const SURVEY_PHOTO_MAX = 10;

export const DEFAULT_TIER_QUANTITIES = [30, 50, 100];
