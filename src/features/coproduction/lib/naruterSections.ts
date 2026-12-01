// 나루터 맨 위 배너 · 인기 줄에 넣을 항목 고르기 (화면 밖 순수 함수라 테스트할 수 있다)
import { amountProgress } from "@/features/coproduction/lib/status";
import type { CoproductionSummary, NaruterItem } from "@/features/coproduction/types";

const numericId = (id: string) => Number(id) || 0;

const isOpenCoproduction = (item: CoproductionSummary) =>
  item.status === "recruiting" && !item.closed;

// 맨 위 배너: 가장 최근에 올린 수요조사 · 공동제작 (지금 열려 있는 것만).
// 목록 응답에 올린 시각이 없어 id 가 클수록 최근으로 본다 → 공동제작 · 수요조사를 번갈아 섞는다
export const latestBanners = (items: NaruterItem[], limit = 5): NaruterItem[] => {
  const coproductions = items
    .filter((item) => item.kind === "coproduction" && isOpenCoproduction(item.data))
    .sort((a, b) => numericId(b.data.id) - numericId(a.data.id));
  const surveys = items
    .filter((item) => item.kind === "survey" && item.data.status === "open")
    .sort((a, b) => numericId(b.data.id) - numericId(a.data.id));

  const picked: NaruterItem[] = [];
  for (let index = 0; picked.length < limit; index++) {
    const project = coproductions[index];
    const survey = surveys[index];
    if (!project && !survey) break;
    if (project) picked.push(project);
    if (survey && picked.length < limit) picked.push(survey);
  }
  return picked;
};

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

// 검색: 제목 · 작가 이름에 검색어가 들어 있는 배 (대소문자 · 앞뒤 공백 무시)
export const matchesKeyword = (item: NaruterItem, keyword: string) => {
  const query = keyword.trim().toLowerCase();
  if (!query) return true;
  return [item.data.title, item.data.artistName].some((text) =>
    text?.toLowerCase().includes(query),
  );
};
