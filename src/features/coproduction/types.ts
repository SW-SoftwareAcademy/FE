import type { ArtistReview, ReviewScore } from "@/features/artistProfile/types";
import type { CountryCode } from "@/shared/constants/country";
import type { ImageAsset } from "@/shared/types/image";

export type CoproductionStatus = "recruiting" | "paying" | "producing" | "shipped";
export type CoproductionFilter = "all" | CoproductionStatus;
export type CoproductionSort = "deadline" | "newest" | "mostBoarded";

export interface CoproductionTier {
  label: string;
  price: number;
  minQuantity: number;
}

export interface ShippingCountry {
  code: CountryCode;
  label: string;
  peopleCount: number;
  quantity: number;
  perUnitFee: number;
  note?: string;
}

export interface Inquiry {
  id: string;
  answered: boolean;
  secret: boolean;
  question: string;
  author: string;
  createdAt: string;
  answer?: { author: string; createdAt: string; text: string };
}

export interface CoproductionSummary {
  id: string;
  status: CoproductionStatus;
  title: string;
  artistId: string;
  artistName: string;
  image: ImageAsset;
  imageFit: "cover" | "contain";
  price: number;
  currentQuantity: number;
  goalQuantity: number;
  daysLeft: number;
  remainingLabel: string;
  paidPeople?: number;
  totalPeople?: number;
  shipLabel?: string;
  createdAt: string;
}

export interface CoproductionDetail extends CoproductionSummary {
  images: ImageAsset[];
  participantCount: number;
  tiers: CoproductionTier[];
  arrivalCountries: CountryCode[];
  shippingSummary: string;
  shippingDescription: string;
  shippingCountries: ShippingCountry[];
  shippingNotes: string;
  fundingPeriod: string;
  paymentSummary: string;
  paymentNotes: string;
  shipStartDate: string;
  goodsSummary: string;
  goodsInfo: { label: string; value: string }[];
  kStory: { title: string; body: string };
  likeCount: number;
  shareCount: number;
  boardingNumber?: number;
  myQuantity?: number;
  reviewSummary: { totalCount: number; scores: ReviewScore[] };
  reviews: ArtistReview[];
  inquiries: Inquiry[];
}
