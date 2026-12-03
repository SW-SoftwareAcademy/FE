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
  // 이미 서버에 있는 사진(수요조사 사진 등)의 주소 → fileId. 다시 올리지 않는다
  photoFileIds?: Record<string, number>;
  title: string;
  goodsType?: GoodsType;
  price: string;
  targetAmount: string;
  maxPerPerson: string;
  deadline?: string;
  // 예상 발송일 (yyyy-MM-dd) · USDC 안전결제 발송 기한
  shippingDate?: string;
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
  | "shippingDate"
  | "countries"
  | "goodsInfo"
  | "kStory";

export type ShipDraftErrors = Partial<Record<ShipDraftErrorKey, string>>;

export interface GuidePlan {
  id: string;
  artworkTitle: string;
  goodsType: GoodsType;
  analyzedAt: string;
  countries: ArrivalCountry[];
  title: string;
  price: number;
  targetAmount: number;
  breakEven: number;
  kStory: string;
  intro: Record<IntroLang, string>;
}
