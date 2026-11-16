import { useQuery } from "@tanstack/react-query";
import { getArtistProfile } from "@/features/artistProfile/api/artistProfileApi";

export default function useArtistProfileQuery(artistId: string) {
  return useQuery({
    queryKey: ["artistProfile", artistId],
    queryFn: () => getArtistProfile(artistId),
    enabled: artistId.length > 0,
  });
}
