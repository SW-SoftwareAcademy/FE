import { useQuery } from "@tanstack/react-query";
import { searchArtists } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";

export default function useArtistSearchQuery(keyword: string) {
  return useQuery({
    queryKey: artistQueryKeys.search(keyword),
    queryFn: () => searchArtists(keyword),
    enabled: keyword.trim().length > 0,
  });
}
