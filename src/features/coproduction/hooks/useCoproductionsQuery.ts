import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCoproductions } from "@/features/coproduction/api/coproductionApi";
import type { CoproductionFilter, CoproductionSort } from "@/features/coproduction/types";

export default function useCoproductionsQuery(
  filter: CoproductionFilter,
  sort: CoproductionSort,
  simulateError = false,
) {
  return useQuery({
    queryKey: ["coproductions", filter, sort, simulateError],
    queryFn: () => getCoproductions(filter, sort, simulateError),
    placeholderData: keepPreviousData,
    retry: false,
  });
}
