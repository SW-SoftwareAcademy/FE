import { toArtistProfileView } from "@/features/artistProfile/api/artistProfileMapper";
import { useGetArtist } from "@/shared/api/generated/artist/artist";
import { STALE_TIME } from "@/shared/api/queryClient";
import { toServerId } from "@/shared/api/serverId";

// 팬이 보는 작가 프로필 머리·소개·채널
export default function useArtistDetailQuery(artistId: string) {
  const serverId = toServerId(artistId);

  return useGetArtist(serverId ?? 0, undefined, {
    query: {
      enabled: serverId !== undefined,
      staleTime: STALE_TIME.default,
      select: toArtistProfileView,
    },
  });
}
