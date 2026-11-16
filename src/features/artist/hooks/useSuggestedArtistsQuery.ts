import { useQuery } from "@tanstack/react-query";
import { getSuggestedArtists } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";

export default function useSuggestedArtistsQuery(limit: number) {
  return useQuery({
    queryKey: artistQueryKeys.suggested(limit),
    queryFn: () => getSuggestedArtists(limit),
  });
}
