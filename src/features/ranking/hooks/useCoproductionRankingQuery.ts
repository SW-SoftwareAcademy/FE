import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCoproductionRanking } from "@/features/ranking/api/rankingApi";
import type { CoproductionRankingPeriod } from "@/features/ranking/types";
import type { CountryCode } from "@/shared/constants/country";

export default function useCoproductionRankingQuery(
  period: CoproductionRankingPeriod,
  country: CountryCode,
) {
  return useQuery({
    queryKey: ["ranking", "coproductions", period, country],
    queryFn: () => getCoproductionRanking(period, country),
    placeholderData: keepPreviousData,
  });
}
