import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getArtists } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";
import type { ArtistListParams } from "@/features/artist/types";

export default function useArtistsQuery(params: ArtistListParams) {
  return useQuery({
    queryKey: artistQueryKeys.list(params),
    queryFn: () => getArtists(params),
    placeholderData: keepPreviousData,
  });
}
