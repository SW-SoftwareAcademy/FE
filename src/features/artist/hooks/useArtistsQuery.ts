import { keepPreviousData } from "@tanstack/react-query";
import { toArtist, toArtistListParams } from "@/features/artist/api/artistMapper";
import type { ArtistListParams, ArtistListResponse } from "@/features/artist/types";
import { useGetArtistsInfinite } from "@/shared/api/generated/artist/artist";
import { flattenPages, pageInfiniteOptions, totalCountOf } from "@/shared/api/pagination";

// 작가 목록 (무한 스크롤). data 는 { artists, totalCount }
export default function useArtistsQuery(params: ArtistListParams, size?: number) {
  return useGetArtistsInfinite<ArtistListResponse>(
    { ...toArtistListParams(params), size },
    {
      query: {
        ...pageInfiniteOptions,
        placeholderData: keepPreviousData,
        select: ({ pages }) => ({
          artists: flattenPages(pages).map(toArtist),
          totalCount: totalCountOf(pages),
        }),
      },
    },
  );
}
