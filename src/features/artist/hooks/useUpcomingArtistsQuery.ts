import { useQuery } from "@tanstack/react-query";
import { getUpcomingArtists } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";

export default function useUpcomingArtistsQuery() {
  return useQuery({ queryKey: artistQueryKeys.upcoming, queryFn: getUpcomingArtists });
}
