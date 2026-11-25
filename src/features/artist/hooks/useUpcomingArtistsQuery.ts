import { toArtist } from "@/features/artist/api/artistMapper";
import { useGetArtists } from "@/shared/api/generated/artist/artist";

const UPCOMING_LIMIT = 3;

// 곧 출항(모집 마감 D-3 이내) 배가 있는 작가
export default function useUpcomingArtistsQuery() {
  return useGetArtists(
    { activityStatuses: "DEPARTING_SOON", size: UPCOMING_LIMIT },
    { query: { select: (data) => (data.content ?? []).map(toArtist) } },
  );
}
