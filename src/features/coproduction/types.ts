import type { ArtistReview, ReviewScore } from "@/features/artistProfile/types";
import type { Survey } from "@/features/survey/types";
import type { ProjectDetailResponseRefundStatus } from "@/shared/api/generated/model/projectDetailResponseRefundStatus";
import type { CountryCode } from "@/shared/constants/country";
import type { ImageAsset } from "@/shared/types/image";

export type CoproductionStatus =
  "recruiting" | "paying" | "paid" | "producing" | "made" | "shipped";
export type ProductionStatus = Extract<
  CoproductionStatus,
  "paid" | "producing" | "made" | "shipped"
>;
// Figma 상태값 명세: 공통 칩은 전체 · 수요조사 중 · 결제 진행 중 · 모집 마감 4개 (모집 중인 배는 전체에서 보임)
// 서버 목록 정렬은 마감 임박순(DEADLINE) · 최신순(LATEST). 인기순은 앱에서 계산한다
export type CoproductionSort = "deadline" | "popular";

export interface CoproductionTier {
  label: string;
  price: number;
  // 서버가 회원 표시 통화로 환산한 문구 ("$7.50"). 없으면 원화로 보여 준다
  priceText?: string;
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
  // 서버가 표시 통화로 환산한 개당 배송비 · 내 몫 문구. 없으면 원화로 보여 준다
  perUnitFeeText?: string;
  myShareText?: string;
  feeTiers: ShippingFeeTier[];
  domesticFee: number;
  note?: string;
  isMine?: boolean;
}

export interface ProductionUpdate {
  id: string;
  title: string;
  body: string;
  date: string;
  image?: ImageAsset;
  trackingUrl?: string;
}

// ended: 모집이 끝났지만 사유를 알 수 없는 배 (결제하지 않은 팬에게 보이는 마감)
export type ClosedReason = "underTarget" | "unpaid" | "removed" | "ended";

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
  // 기계 번역됐을 때만 있는 원문 (원문 보기)
  questionOriginal?: string;
  author: string;
  createdAt: string;
  answer?: { author: string; createdAt: string; text: string; textOriginal?: string };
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
  // 서버가 회원 표시 통화로 환산한 단가 문구 (displayPrice). 없으면 원화로 보여 준다
  priceText?: string;
  currentQuantity: number;
  // 목표 판정은 금액 기준이고 goalQuantity 는 예상치다
  goalQuantity: number;
  fundedAmount?: number;
  goalAmount?: number;
  // 서버가 표시 통화로 환산한 모은 금액 · 목표 금액 · 남은 금액 문구. 없으면 원화로 보여 준다
  fundedText?: string;
  goalText?: string;
  leftText?: string;
  // 달성률(%). 100 을 넘을 수 있다
  achievementRate?: number;
  daysLeft: number;
  remainingLabel: string;
  paidPeople?: number;
  totalPeople?: number;
  shipLabel?: string;
  createdAt: string;
  closed?: ClosedReason;
}

export interface CoproductionDetail extends CoproductionSummary {
  artistAvatar?: ImageAsset;
  artistVerified?: boolean;
  // 로그인한 팬의 작가 팔로우 여부 (서버 응답)
  artistFollowing?: boolean;
  shippableToMe?: boolean;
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
  // bodyOriginal: 기계 번역됐을 때만 있는 원문 (원문 보기)
  kStory: { title: string; body: string; bodyOriginal?: string };
  likeCount: number;
  liked?: boolean;
  shareCount?: number;
  inquiryCount?: number;
  // 내 탑승 ID (서버 myParticipation.participationId · 뱃표·취소·결제에 쓴다)
  participationId?: string;
  boardingNumber?: number;
  myQuantity?: number;
  waitingCount?: number;
  waitNumber?: number;
  myPaid?: boolean;
  myEstimatedTotal?: number;
  myPayment?: MyPayment;
  // 결제 미달 실패 때 서버가 알려 준 내 환불 금액
  myRefundAmount?: number;
  // 내려간 배의 환불 진행 상태. COMPLETED 일 때만 돌려드렸다고 말한다
  refundStatus?: NonNullable<ProjectDetailResponseRefundStatus>;
  updates?: ProductionUpdate[];
  shipment?: ProductionUpdate;
  reviewSummary: { totalCount: number; scores: ReviewScore[] };
  reviews: ArtistReview[];
  inquiries: Inquiry[];
}

export type NaruterItem =
  { kind: "coproduction"; data: CoproductionSummary } | { kind: "survey"; data: Survey };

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
