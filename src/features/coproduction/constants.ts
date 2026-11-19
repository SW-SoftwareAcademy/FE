import type {
  CoproductionFilter,
  CoproductionSort,
  CoproductionStatus,
} from "@/features/coproduction/types";

export const FILTER_LABEL: Record<CoproductionFilter, string> = {
  all: "전체",
  recruiting: "모집 중",
  paying: "결제 진행",
  producing: "제작 중",
  shipped: "발송 완료",
};

export const EMPTY_STATUS_LABEL: Record<CoproductionStatus, string> = {
  recruiting: "모집 중인",
  paying: "결제 진행 중인",
  producing: "제작 중인",
  shipped: "발송 완료된",
};

export const SORT_LABEL: Record<CoproductionSort, string> = {
  deadline: "마감 임박순",
  newest: "최신순",
  mostBoarded: "탑승 많은순",
};

export const BOAT_SEAT_COUNT = 12;
