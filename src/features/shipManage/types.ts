import type { ArrivalCountry } from "@/features/shipRegister/types";
import type { StudioShipStatus } from "@/features/studio/types";
import type { SurveyTier } from "@/features/survey/types";
import type { ImageAsset } from "@/shared/types/image";

export type ManagedStatus = Exclude<StudioShipStatus, "survey">;

export interface Shipment {
  carrier: string;
  tracking: string;
  link: string;
  shipped: boolean;
}

export interface ShipCountry {
  code: ArrivalCountry;
  feeLabel: string;
  receiver: string;
  // 실제로 보낼 물류센터 주소 (서버가 안 주면 비어 있다)
  receiverAddress?: string;
  people: number;
  quantity: number;
  // 결제 완료된 발송 대상
  shipPeople: number;
  shipQuantity: number;
  // 이번에 발송할 탑승자 수 (0이면 송장 입력 대상이 아니다, 서버가 안 주면 undefined)
  pendingShipmentCount?: number;
  // 이미 발송한 나라 (송장이 없어도 서버 상태 기준)
  shipped: boolean;
  shipment?: Shipment;
}

export interface Passenger {
  id: string;
  nickname: string;
  country: ArrivalCountry;
  quantity: number;
  boardedAt: string;
  paid: boolean;
}

// 서버 상태 변경 동작 (관리 상세의 allowedActions)
export type ShipAction =
  | "EXTEND_RECRUITMENT"
  | "EXTEND_PAYMENT"
  | "CONFIRM_FAILURE"
  | "COMPLETE_PAYMENT"
  | "START_PRODUCTION"
  | "COMPLETE_PRODUCTION";

export interface ManagedShip {
  id: string;
  version: number;
  title: string;
  image: ImageAsset;
  status: ManagedStatus;
  price: number;
  maxPerPerson: number;
  targetAmount: number;
  fundedAmount: number;
  tiers: SurveyTier[];
  countries: ShipCountry[];
  totalPeople: number;
  totalQuantity: number;
  paidPeople: number;
  paidQuantity: number;
  pendingPeople: number;
  deadline: string;
  paymentDueLabel?: string;
  paymentExpired?: boolean;
  failedConfirmed?: boolean;
  launchDate?: string;
  expectedShipDate?: string;
  // 예상 발송일 · 결제 마감 날짜 (yyyy-MM-dd, KST)
  expectedShipKey?: string;
  paymentDueKey?: string;
  // 제작 시작 전(모집 · 결제 · 연장 결정 대기)에만 예상 발송일을 바꿀 수 있다
  canEditShipDate: boolean;
  productionStartedAt?: string;
  sampleDoneAt?: string;
  canShip: boolean;
  allowedActions: string[];
  nextReminderAvailableAt?: string;
  // 서버 canRemind (관리 상세). 없으면 홈 할 일 값으로 대신한다
  canRemind?: boolean;
}
