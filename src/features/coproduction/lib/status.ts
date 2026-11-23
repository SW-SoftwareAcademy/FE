import type {
  CoproductionStatus,
  CoproductionSummary,
  ProductionStatus,
} from "@/features/coproduction/types";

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
