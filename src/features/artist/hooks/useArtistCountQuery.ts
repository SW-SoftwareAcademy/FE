import { keepPreviousData } from "@tanstack/react-query";
import { toArtistListParams } from "@/features/artist/api/artistMapper";
import type { ArtistFilter } from "@/features/artist/types";
import { useGetArtists } from "@/shared/api/generated/artist/artist";

// 필터 시트의 "작가 N명 보기" 미리 세기 (1건만 받아 전체 수를 읽는다)
export default function useArtistCountQuery(filter: ArtistFilter, enabled: boolean) {
  return useGetArtists(
    { ...toArtistListParams({ filter, sort: "recommended" }), size: 1 },
    {
      query: {
        enabled,
        placeholderData: keepPreviousData,
        select: (data) => data.pageInfo?.totalElements ?? 0,
      },
    },
  );
}
