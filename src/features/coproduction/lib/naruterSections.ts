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

// 인기 줄: 모집 중인 배 중 목표 금액에 많이 다가간 순서
export const popularPicks = (items: NaruterItem[], limit = 8): CoproductionSummary[] =>
  items
    .flatMap((item) =>
      item.kind === "coproduction" && isOpenCoproduction(item.data) ? [item.data] : [],
    )
    .sort((a, b) => amountProgress(b).rate - amountProgress(a).rate)
    .slice(0, limit);
