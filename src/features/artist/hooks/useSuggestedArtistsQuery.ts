import { toArtist } from "@/features/artist/api/artistMapper";
import { useGetArtists } from "@/shared/api/generated/artist/artist";

// 이런 작가는 어때요? (추천순 앞쪽 작가)
export default function useSuggestedArtistsQuery(limit: number) {
  return useGetArtists(
    { sort: "RECOMMENDED", size: limit },
    { query: { select: (data) => (data.content ?? []).map(toArtist) } },
  );
}
