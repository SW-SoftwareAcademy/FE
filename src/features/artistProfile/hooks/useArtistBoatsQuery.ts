import { toArtistBoats } from "@/features/artistProfile/api/artistProfileMapper";
import type { ArtistShip } from "@/features/artistProfile/types";
import type { Survey } from "@/features/survey/types";
import { useGetArtistBoatsInfinite } from "@/shared/api/generated/artist/artist";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { toServerId } from "@/shared/api/serverId";

const PAGE_SIZE = 20;

// 작가의 배 (수요조사·공동제작). 상태 칩은 화면에서 나누므로 전체를 받는다
export default function useArtistBoatsQuery(artistId: string, artistName: string, enabled = true) {
  const serverId = toServerId(artistId);

  return useGetArtistBoatsInfinite<{ ships: ArtistShip[]; surveys: Survey[] }>(
    artistId,
    { size: PAGE_SIZE },
    {
      query: {
        enabled: enabled && serverId !== undefined,
        ...pageInfiniteOptions,
        select: ({ pages }) => toArtistBoats(flattenPages(pages), artistId, artistName),
      },
    },
  );
}
