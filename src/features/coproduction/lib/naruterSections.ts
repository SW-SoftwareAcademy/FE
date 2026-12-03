// 나루터 맨 위 배너 · 인기 줄에 넣을 항목 고르기 (화면 밖 순수 함수라 테스트할 수 있다)
import { amountProgress } from "@/features/coproduction/lib/status";
import type { CoproductionSummary, NaruterItem } from "@/features/coproduction/types";

const isOpenCoproduction = (item: CoproductionSummary) =>
  item.status === "recruiting" && !item.closed;

const isOpenSurvey = (item: NaruterItem) =>
  item.kind === "survey" && item.data.status === "open" && !item.data.closed;

// 맨 위 배너: 가장 최근에 올린 수요조사 · 공동제작 (지금 열려 있는 것만).
// 서버 최신순(LATEST · createdAt 내림차순) 목록을 받아 순서는 그대로 두고 열린 것만 고른다
export const latestBanners = (items: NaruterItem[], limit = 5): NaruterItem[] =>
  items
    .filter((item) => (item.kind === "survey" ? isOpenSurvey(item) : isOpenCoproduction(item.data)))
    .slice(0, limit);

// '전체 배' 화면: 마감이 끝난 배는 빼고 (모집 중 · 결제 진행 중 공동제작, 진행 중 수요조사만)
const isOngoing = (item: NaruterItem) =>
  item.kind === "survey"
    ? item.data.status === "open" && !item.data.closed
    : !item.data.closed && (item.data.status === "recruiting" || item.data.status === "paying");

// 인기 점수: 공동제작은 목표 금액 달성률, 수요조사는 첫 단가 구간 수량 대비 모인 수량 (둘 다 %)
const popularity = (item: NaruterItem) => {
  if (item.kind === "coproduction") return amountProgress(item.data).rate;
  const first = item.data.tiers[0]?.minQuantity ?? 0;
  return first > 0 ? Math.floor((item.data.baseQuantity / first) * 100) : 0;
};

export type ShipSort = "deadline" | "popular";

// 마감 임박순은 서버 순서(마감 가까운 순) 그대로, 인기순은 점수 높은 순 (같으면 마감 가까운 쪽 먼저)
export const sortShips = (items: NaruterItem[], sort: ShipSort): NaruterItem[] =>
  sort === "deadline"
    ? items
    : items
        .map((item, index) => ({ item, index, score: popularity(item) }))
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map(({ item }) => item);

// '전체 배' 화면 목록: 마감 끝난 배를 뺀 뒤 정렬
export const sortOngoingShips = (items: NaruterItem[], sort: ShipSort) =>
  sortShips(items.filter(isOngoing), sort);

// 인기 줄: 모집 중인 배 중 목표 금액에 많이 다가간 순서
export const popularPicks = (items: NaruterItem[], limit = 8): CoproductionSummary[] =>
  items
    .flatMap((item) =>
      item.kind === "coproduction" && isOpenCoproduction(item.data) ? [item.data] : [],
    )
    .sort((a, b) => amountProgress(b).rate - amountProgress(a).rate)
    .slice(0, limit);

// 검색어 최대 길이 (서버 keyword 100자 이하)
export const KEYWORD_MAX_LENGTH = 100;

// 서버 검색어: 앞뒤 공백을 빼고 100자까지. 비어 있으면 보내지 않는다
export const toSearchKeyword = (keyword: string): string | undefined => {
  const trimmed = keyword.trim().slice(0, KEYWORD_MAX_LENGTH).trim();
  return trimmed || undefined;
};
