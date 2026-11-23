import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCoproductions } from "@/features/coproduction/api/coproductionApi";
import type { CoproductionFilter, CoproductionSort } from "@/features/coproduction/types";

export default function useCoproductionsQuery(
  filter: Exclude<CoproductionFilter, "survey">,
  sort: CoproductionSort,
) {
  return useQuery({
    queryKey: ["coproductions", filter, sort],
    queryFn: () => getCoproductions(filter, sort),
    placeholderData: keepPreviousData,
  });
}
