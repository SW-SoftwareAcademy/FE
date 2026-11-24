import type { GoodsType } from "@/features/artist/types";
import type { CountryCode } from "@/shared/constants/country";
import type { ImageAsset } from "@/shared/types/image";

export type ArrivalCountry = Exclude<CountryCode, "ALL">;

export type IntroLang = "ko" | "ja" | "en";

export type FilledField =
  | "title"
  | "goodsType"
  | "price"
  | "targetAmount"
  | "maxPerPerson"
  | "countries"
  | "kStory"
  | "intro";

export type DraftSource =
  { kind: "guide"; planId: string; breakEven: number } | { kind: "survey"; surveyId: string };

export interface ShipDraft {
  photos: ImageAsset[];
  title: string;
  goodsType?: GoodsType;
  price: string;
  targetAmount: string;
  maxPerPerson: string;
  deadline?: string;
  countries: ArrivalCountry[];
  size: string;
  material: string;
  composition: string;
  kStory: string;
  intro: Record<IntroLang, string>;
  source?: DraftSource;
  filled: FilledField[];
}

export type ShipDraftErrorKey =
  | "photos"
  | "title"
  | "goodsType"
  | "price"
  | "targetAmount"
  | "deadline"
  | "countries"
  | "goodsInfo";

export type ShipDraftErrors = Partial<Record<ShipDraftErrorKey, string>>;

export interface GuidePlan {
  id: string;
  artworkTitle: string;
  goodsType: GoodsType;
  analyzedAt: string;
  countries: ArrivalCountry[];
  recommendation: string;
  title: string;
  price: number;
  targetAmount: number;
  breakEven: number;
  kStory: string;
  intro: Record<IntroLang, string>;
}

export interface RegisteredShip {
  id: string;
  title: string;
  image: ImageAsset;
  goodsType: GoodsType;
  price: number;
  targetAmount: number;
  deadline: string;
  createdAt: string;
  countries: ArrivalCountry[];
}
