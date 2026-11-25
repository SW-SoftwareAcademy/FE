import { keepPreviousData } from "@tanstack/react-query";
import { RANKING_CRITERIA, toArtistRanking } from "@/features/ranking/lib/mappers";
import type { ArtistRankingType } from "@/features/ranking/types";
import { useGetArtistRankings } from "@/shared/api/generated/rankings/rankings";
import { STALE_TIME } from "@/shared/api/queryClient";
import type { CountryCode } from "@/shared/constants/country";

// 작가 순위는 매주 월요일 갱신이라 길게 둔다
export default function useArtistRankingQuery(type: ArtistRankingType, country: CountryCode) {
  return useGetArtistRankings(
    { criteria: RANKING_CRITERIA[type], countryCode: country },
    {
      query: {
        staleTime: STALE_TIME.long,
        placeholderData: keepPreviousData,
        select: (data) => toArtistRanking(data, type),
      },
    },
  );
}
