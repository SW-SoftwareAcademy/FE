import { COPRODUCTIONS, toSummary } from "@/features/coproduction/api/coproductionMock";
import type {
  CoproductionDetail,
  CoproductionFilter,
  CoproductionSort,
  CoproductionSummary,
} from "@/features/coproduction/types";
import { delay } from "@/shared/lib/mock";

const SORTERS: Record<
  CoproductionSort,
  (a: CoproductionSummary, b: CoproductionSummary) => number
> = {
  deadline: (a, b) => a.daysLeft - b.daysLeft,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  mostBoarded: (a, b) => b.currentQuantity - a.currentQuantity,
};

const STATUS_ORDER = ["recruiting", "paying", "producing", "shipped"];

export const getCoproductions = async (
  filter: CoproductionFilter,
  sort: CoproductionSort,
  simulateError = false,
): Promise<CoproductionSummary[]> => {
  await delay();

  if (simulateError) throw new Error("COPRODUCTION_LIST_FAILED");

  return COPRODUCTIONS.filter((item) => !item.closed)
    .map(toSummary)
    .filter((item) => filter === "all" || item.status === filter)
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || SORTERS[sort](a, b),
    );
};

export const getCoproduction = async (id: string): Promise<CoproductionDetail | null> => {
  await delay();

  return COPRODUCTIONS.find((item) => item.id === id) ?? null;
};
