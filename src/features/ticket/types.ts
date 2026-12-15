import type { CountryCode } from "@/shared/constants/country";
import type { ClosedReason, CoproductionStatus } from "@/features/coproduction/types";
import type { ImageAsset } from "@/shared/types/image";

export type ActiveTicketStatus =
  "boarding" | "paymentDue" | "waiting" | "awaitingLaunch" | "launched";

export type PastTicketStatus = "received" | "cancelled" | "failed" | "expired" | "waitEnded";

export type TicketStatus = ActiveTicketStatus | PastTicketStatus;

export type ActiveTicketGroup =
  "boarding" | "paymentDue" | "waiting" | "awaitingLaunch" | "launched";

export type PastTicketGroup = "received" | "ended";

export type TicketFilter = "all" | ActiveTicketGroup;

export type TicketTab = "active" | "past";

export type TicketStepKey =
  "boarded" | "goal" | "paid" | "launched" | "producing" | "shippedOut" | "arrived" | "delivering";

export interface TicketMeta {
  boardedAt?: string;
  option?: string;
  deadlineLabel?: string;
  steps?: Partial<Record<TicketStepKey, string>>;
  // 서버 타임라인 단계 순서 (서버 배열 그대로)
  timeline?: TicketStepKey[];
  // 서버 타임라인의 지금 단계 (없으면 뱃표 상태로 추정)
  currentStep?: TicketStepKey;
  // 출항일 2026.11.12 (뱃표 공유 이미지)
  departedAt?: string;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  endedAt?: string;
  progressNote?: string;
  // 발송 완료라 수령 확인을 할 수 있는지
  canConfirmReceipt?: boolean;
}

// 뱃표 화면에서 쓰는 공동제작 정보 (서버 뱃표 응답에 있는 값만)
export interface TicketItem {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  // 썸네일이 없으면 빈 값 (배경색만 보인다)
  image: ImageAsset;
  imageFit: "cover" | "contain";
  status: CoproductionStatus;
  closed?: ClosedReason;
  boardingNumber?: number;
  waitNumber?: number;
  myQuantity?: number;
  currentQuantity?: number;
  goalQuantity?: number;
  // 공동제작 목표 금액 · 모은 금액 · 달성률(%) — 목표 판정은 금액 기준
  achievementRate?: number;
  fundedAmount?: number;
  goalAmount?: number;
  // 서버가 표시 통화로 환산한 목표 · 모은 금액 문구 (뱃표 상세만). 없으면 원화로 보여 준다
  goalAmountText?: string;
  fundedAmountText?: string;
  daysLeft?: number;
  remainingLabel?: string;
  paidPeople?: number;
  totalPeople?: number;
}

export interface TicketAmounts {
  goods: number;
  bundleFee: number;
  tierQuantity?: number;
  domesticFee: number;
  tax: number;
  total: number;
  totalUsd?: number;
  // 서버가 표시 통화로 환산한 문구 (displayAmounts). 없는 항목은 원화로 보여 준다
  texts?: Partial<Record<"goods" | "bundleFee" | "domesticFee" | "tax" | "total", string>>;
}

export interface TicketPaymentInfo {
  paymentId?: number;
  method?: "card" | "usdc";
  paidAt?: string;
}

// USDC 안전결제 조건 (결제 조회 응답). 연동 전에는 비어 있을 수 있다
export interface TicketEscrowTerms {
  artistWalletAddress?: string;
  // 발송 기한 (서버 원문 · 시간대 없는 KST)
  shipDeadline?: string;
  // "2월 15일" (KST)
  shipDeadlineLabel?: string;
  // 서버가 발송 기한을 정할 수 없다고 알려 줌 (작가가 예상 발송일을 아직 안 정함) → 안전결제 불가
  shipDeadlineMissing: boolean;
}

export interface Ticket {
  // 탑승 ID (participationId)
  id: string;
  // 이 뱃표의 도착 나라 (서버 countryCode)
  country?: CountryCode;
  status: TicketStatus;
  item: TicketItem;
  meta: TicketMeta;
  paymentAmount?: number;
  refundAmount?: number;
  // 서버가 표시 통화로 환산한 결제 · 환불 금액 문구. 없으면 원화로 보여 준다
  paymentAmountText?: string;
  refundAmountText?: string;
  amounts?: TicketAmounts;
  payment?: TicketPaymentInfo;
  // 결제 진행 인원 (서버 paymentProgress). 객체가 없는 단계면 비어 있다
  paymentProgress?: { paidCount: number; participantCount: number };
}
