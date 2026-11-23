import type { CoproductionFilter, CoproductionSort } from "@/features/coproduction/types";

export const FILTER_LABEL: Record<CoproductionFilter, string> = {
  all: "전체",
  survey: "수요조사 중",
  recruiting: "모집 중",
  paying: "결제 진행 중",
  closed: "모집 마감",
};

export const EMPTY_FILTER_LABEL: Record<Exclude<CoproductionFilter, "all">, string> = {
  survey: "수요조사 중인",
  recruiting: "모집 중인",
  paying: "결제 진행 중인",
  closed: "모집 마감된",
};

export const SORT_LABEL: Record<CoproductionSort, string> = {
  deadline: "마감 임박순",
  newest: "최신순",
  mostBoarded: "탑승 많은순",
};

export const BOAT_SEAT_COUNT = 12;
