import { toArtist } from "@/features/artist/api/artistMapper";
import { useGetArtists } from "@/shared/api/generated/artist/artist";

const SEARCH_LIMIT = 20;

// 작가 검색 결과 (활동명·로마자·게시물·공개 배 제목)
export default function useArtistSearchQuery(keyword: string) {
  const trimmed = keyword.trim();

  return useGetArtists(
    { keyword: trimmed, size: SEARCH_LIMIT },
    {
      query: {
        enabled: trimmed.length > 0,
        select: (data) => (data.content ?? []).map(toArtist),
      },
    },
  );
}
