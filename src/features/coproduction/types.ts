import type { ArtistReview, ReviewScore } from "@/features/artistProfile/types";
import type { CountryCode } from "@/shared/constants/country";
import type { ImageAsset } from "@/shared/types/image";

export type CoproductionStatus =
  "recruiting" | "paying" | "paid" | "producing" | "made" | "shipped";
export type ProductionStatus = Extract<
  CoproductionStatus,
  "paid" | "producing" | "made" | "shipped"
>;
export type CoproductionFilter = "all" | "survey" | "recruiting" | "paying" | "closed";
export type CoproductionSort = "deadline" | "newest" | "mostBoarded";

export interface CoproductionTier {
  label: string;
  price: number;
  minQuantity: number;
}

export interface ShippingFeeTier {
  minQuantity: number;
  fee: number;
}

export interface ShippingCountry {
  code: CountryCode;
  label: string;
  peopleCount: number;
  quantity: number;
  perUnitFee: number;
  feeTiers: ShippingFeeTier[];
  domesticFee: number;
  note?: string;
}

export interface ProductionUpdate {
  id: string;
  title: string;
  body: string;
  date: string;
  image?: ImageAsset;
  trackingUrl?: string;
}

export type ClosedReason = "underTarget" | "unpaid" | "removed";

export interface MyPayment {
  amount: number;
  paidAt: string;
  methodKind: "card" | "usdc";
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
  closed?: ClosedReason;
}

export interface CoproductionDetail extends CoproductionSummary {
  images: ImageAsset[];
  participantCount: number;
  maxPerPerson: number;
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
  waitingCount?: number;
  waitNumber?: number;
  myPaid?: boolean;
  myEstimatedTotal?: number;
  myPayment?: MyPayment;
  updates?: ProductionUpdate[];
  shipment?: ProductionUpdate;
  reviewSummary: { totalCount: number; scores: ReviewScore[] };
  reviews: ArtistReview[];
  inquiries: Inquiry[];
}

export type PaymentMethodId = string;

export interface PaymentMethod {
  id: PaymentMethodId;
  kind: "card" | "usdc";
  label: string;
  brand?: string;
  expiryLabel?: string;
  balance?: number;
  balanceLabel?: string;
  address?: string;
}
