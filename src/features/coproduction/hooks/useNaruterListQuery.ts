import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getNaruterList } from "@/features/coproduction/api/coproductionApi";
import type { CoproductionFilter, CoproductionSort } from "@/features/coproduction/types";

export default function useNaruterListQuery(
  filter: CoproductionFilter,
  sort: CoproductionSort,
  simulateError = false,
) {
  return useQuery({
    queryKey: ["naruterList", filter, sort, simulateError],
    queryFn: () => getNaruterList(filter, sort, simulateError),
    placeholderData: keepPreviousData,
    retry: false,
  });
}
