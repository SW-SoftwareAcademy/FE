import type { GoodsType } from "@/features/artist/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import type { ImageAsset } from "@/shared/types/image";

export type GuidePlanStatus = "draft" | "done";

export interface GuideInput {
  artworkTitle: string;
  description: string;
  goodsType?: GoodsType;
  concept: string;
  countries: ArrivalCountry[];
  cost: string;
  price: string;
  minQuantity: string;
}

export interface GuideSimilar {
  title: string;
  price: number;
  result: string;
  failed: boolean;
}

export interface GuideResult {
  analyzedAt: string;
  recommendCountry: ArrivalCountry;
  recommendReason: string;
  analysis: string;
  interest: { country: ArrivalCountry; score: number }[];
  interestSource: string;
  concept: string;
  motif: string;
  motifSource: string;
  plateCost: number;
  breakEven?: number;
  quantityNote?: string;
  copy: { ko: string; ja: string; en: string };
  kStory: string;
  similar: GuideSimilar[];
}

export interface GuideRecord {
  id: string;
  status: GuidePlanStatus;
  updatedAt: string;
  image?: ImageAsset;
  input: GuideInput;
  result?: GuideResult;
  proposalId?: string;
}
