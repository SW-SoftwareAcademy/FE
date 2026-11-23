import { COPRODUCTIONS, toSummary } from "@/features/coproduction/api/coproductionMock";
import { isRecruitClosed } from "@/features/coproduction/lib/status";
import type {
  CoproductionDetail,
  CoproductionFilter,
  CoproductionSort,
  CoproductionSummary,
} from "@/features/coproduction/types";
import { SURVEYS } from "@/features/survey/api/surveyMock";
import type { Survey } from "@/features/survey/types";
import { delay } from "@/shared/lib/mock";

export type NaruterItem =
  { kind: "coproduction"; data: CoproductionSummary } | { kind: "survey"; data: Survey };

const SORTERS: Record<
  CoproductionSort,
  (a: CoproductionSummary, b: CoproductionSummary) => number
> = {
  deadline: (a, b) => a.daysLeft - b.daysLeft,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  mostBoarded: (a, b) => b.currentQuantity - a.currentQuantity,
};

const groupOf = (item: CoproductionDetail) => {
  if (isRecruitClosed(item)) return "closed";
  return item.status === "recruiting" ? "recruiting" : "paying";
};

const GROUP_ORDER = ["recruiting", "paying", "closed"];

const listCoproductions = (filter: CoproductionFilter, sort: CoproductionSort) =>
  COPRODUCTIONS.filter((item) => item.closed !== "removed")
    .filter((item) => filter === "all" || groupOf(item) === filter)
    .sort(
      (a, b) =>
        GROUP_ORDER.indexOf(groupOf(a)) - GROUP_ORDER.indexOf(groupOf(b)) ||
        SORTERS[sort](toSummary(a), toSummary(b)),
    )
    .map(toSummary);

export const getCoproductions = async (
  filter: Exclude<CoproductionFilter, "survey">,
  sort: CoproductionSort,
): Promise<CoproductionSummary[]> => {
  await delay();

  return listCoproductions(filter, sort);
};

export const getNaruterList = async (
  filter: CoproductionFilter,
  sort: CoproductionSort,
  simulateError = false,
): Promise<NaruterItem[]> => {
  await delay();

  if (simulateError) throw new Error("COPRODUCTION_LIST_FAILED");

  const surveys: NaruterItem[] =
    filter === "all" || filter === "survey"
      ? SURVEYS.filter((survey) => survey.status === "open")
          .sort((a, b) => a.dDay - b.dDay)
          .map((data) => ({ kind: "survey", data }))
      : [];
  if (filter === "survey") return surveys;

  const coproductions: NaruterItem[] = listCoproductions(filter, sort).map((data) => ({
    kind: "coproduction",
    data,
  }));
  const firstClosed = coproductions.findIndex(
    (item) => item.kind === "coproduction" && isRecruitClosed(item.data),
  );
  const insertAt = firstClosed === -1 ? coproductions.length : firstClosed;

  return [...coproductions.slice(0, insertAt), ...surveys, ...coproductions.slice(insertAt)];
};

export const getCoproduction = async (id: string): Promise<CoproductionDetail | null> => {
  await delay();

  return COPRODUCTIONS.find((item) => item.id === id) ?? null;
};
