import { keepPreviousData } from "@tanstack/react-query";
import { RANKING_PERIOD, toCoproductionRanking } from "@/features/ranking/lib/mappers";
import type { CoproductionRankingPeriod } from "@/features/ranking/types";
import { useGetProjectRankings } from "@/shared/api/generated/rankings/rankings";
import { STALE_TIME } from "@/shared/api/queryClient";
import type { CountryCode } from "@/shared/constants/country";

// 실시간 순위는 5분마다 갱신된다
export default function useCoproductionRankingQuery(
  period: CoproductionRankingPeriod,
  country: CountryCode,
) {
  return useGetProjectRankings(
    { period: RANKING_PERIOD[period], countryCode: country },
    {
      query: {
        staleTime: STALE_TIME.long,
        placeholderData: keepPreviousData,
        select: toCoproductionRanking,
      },
    },
  );
}
