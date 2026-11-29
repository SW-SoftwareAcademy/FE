import type {
  CoproductionDetail,
  CoproductionStatus,
  CoproductionSummary,
  ProductionStatus,
} from "@/features/coproduction/types";
import { type CountryCode, MY_COUNTRY } from "@/shared/constants/country";

export const PRODUCTION_STATUSES: ProductionStatus[] = ["paid", "producing", "made", "shipped"];

export const PRODUCTION_LABEL: Record<ProductionStatus, string> = {
  paid: "결제 완료",
  producing: "제작 중",
  made: "제작 완료",
  shipped: "발송 완료",
};

export const isProductionStatus = (status: CoproductionStatus): status is ProductionStatus =>
  (PRODUCTION_STATUSES as CoproductionStatus[]).includes(status);

type ClosableItem = Pick<CoproductionSummary, "status"> & { closed?: unknown };

export const isRecruitClosed = (item: ClosableItem) =>
  Boolean(item.closed) || isProductionStatus(item.status);

export const publicStatusLabel = (item: ClosableItem) => {
  if (isRecruitClosed(item)) return "모집 마감";
  return item.status === "recruiting" ? "모집 중" : "결제 진행 중";
};

export const productionStep = (status: ProductionStatus) => PRODUCTION_STATUSES.indexOf(status);

// 서버가 알려 준 내 나라 배송 가능 여부 (없으면 도착 나라 목록으로 판단)
export const canShipToMe = (
  item: Pick<CoproductionDetail, "shippableToMe" | "arrivalCountries">,
  myCountry: CountryCode = MY_COUNTRY,
) => item.shippableToMe ?? item.arrivalCountries.includes(myCountry);

type AmountItem = Pick<
  CoproductionSummary,
  "price" | "currentQuantity" | "goalQuantity" | "fundedAmount" | "goalAmount" | "achievementRate"
>;

// 모은 금액·목표 금액·달성률(%). 서버 값이 없으면 단가×수량으로 채운다
export const amountProgress = (item: AmountItem) => {
  const funded = item.fundedAmount ?? item.price * item.currentQuantity;
  const goal = item.goalAmount ?? item.price * item.goalQuantity;
  const rate = item.achievementRate ?? (goal > 0 ? Math.floor((funded / goal) * 100) : 0);

  return { funded, goal, rate, left: Math.max(0, goal - funded) };
};
