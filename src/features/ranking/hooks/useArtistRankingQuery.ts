import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getArtistRanking } from "@/features/ranking/api/rankingApi";
import type { ArtistRankingType } from "@/features/ranking/types";
import type { CountryCode } from "@/shared/constants/country";

export default function useArtistRankingQuery(type: ArtistRankingType, country: CountryCode) {
  return useQuery({
    queryKey: ["ranking", "artists", type, country],
    queryFn: () => getArtistRanking(type, country),
    placeholderData: keepPreviousData,
  });
}
