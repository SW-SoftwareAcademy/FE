import { STUDIO_SHIPS } from "@/features/studio/api/studioMock";
import type { StudioFilter, StudioShip, StudioSort } from "@/features/studio/types";
import { delay } from "@/shared/lib/mock";

export type StudioMock = "default" | "empty";

export const getStudioShips = async (mock: StudioMock = "default"): Promise<StudioShip[]> => {
  await delay(500);
  return mock === "empty" ? [] : STUDIO_SHIPS;
};

export const filterStudioShips = (
  ships: StudioShip[],
  { query = "", filter, sort }: { query?: string; filter: StudioFilter; sort?: StudioSort },
) => {
  const keyword = query.trim();
  const filtered = ships.filter(
    (ship) =>
      (keyword.length === 0 || ship.title.includes(keyword)) &&
      (filter.statuses.length === 0 || filter.statuses.includes(ship.status)) &&
      (filter.goodsTypes.length === 0 || filter.goodsTypes.includes(ship.goodsType)),
  );

  if (!sort) return filtered;
  const key = sort === "newest" ? "createdAt" : "deadlineAt";
  return [...filtered].sort((a, b) =>
    sort === "newest" ? b[key].localeCompare(a[key]) : a[key].localeCompare(b[key]),
  );
};
