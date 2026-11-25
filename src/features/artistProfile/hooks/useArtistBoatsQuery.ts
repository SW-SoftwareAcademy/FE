import { toArtistBoats } from "@/features/artistProfile/api/artistProfileMapper";
import type { ArtistShip } from "@/features/artistProfile/types";
import type { Survey } from "@/features/survey/types";
import { useGetArtistBoatsInfinite } from "@/shared/api/generated/artist/artist";
import { flattenPages } from "@/shared/api/pagination";
import { toServerId } from "@/shared/api/serverId";

const PAGE_SIZE = "20";

// 작가의 배 (수요조사·공동제작). 상태 칩은 화면에서 나누므로 전체를 받는다
// 이 API 만 page·size 가 문자열이라 공통 pageInfiniteOptions 대신 직접 계산한다
export default function useArtistBoatsQuery(artistId: string, artistName: string, enabled = true) {
  const serverId = toServerId(artistId);

  return useGetArtistBoatsInfinite<{ ships: ArtistShip[]; surveys: Survey[] }>(
    artistId,
    { size: PAGE_SIZE },
    {
      query: {
        enabled: enabled && serverId !== undefined,
        initialPageParam: "0",
        getNextPageParam: (lastPage) => {
          const { page, totalPages } = lastPage?.pageInfo ?? {};
          if (page === undefined || totalPages === undefined) return undefined;

          return page + 1 < totalPages ? String(page + 1) : undefined;
        },
        select: ({ pages }) => toArtistBoats(flattenPages(pages), artistId, artistName),
      },
    },
  );
}
