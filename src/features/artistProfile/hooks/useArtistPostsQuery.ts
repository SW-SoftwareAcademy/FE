import { toArtistPost } from "@/features/artistProfile/api/artistProfileMapper";
import type { ArtistPost } from "@/features/artistProfile/types";
import { useGetArtistPostsInfinite } from "@/shared/api/generated/artist-post/artist-post";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { toServerId } from "@/shared/api/serverId";

// 작가 게시물 (무한 스크롤). 굿즈 제안의 작품 고르기에도 쓴다
export default function useArtistPostsQuery(artistId: string, enabled = true, size?: number) {
  const serverId = toServerId(artistId);

  return useGetArtistPostsInfinite<ArtistPost[]>(
    serverId ?? 0,
    { size },
    {
      query: {
        ...pageInfiniteOptions,
        enabled: enabled && serverId !== undefined,
        select: ({ pages }) => flattenPages(pages).map(toArtistPost),
      },
    },
  );
}
