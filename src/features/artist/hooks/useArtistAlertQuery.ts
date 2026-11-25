import { useQuery } from "@tanstack/react-query";
import { getArtistAlert } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";

export default function useArtistAlertQuery(keyword: string, enabled: boolean) {
  return useQuery({
    queryKey: artistQueryKeys.alert(keyword),
    queryFn: () => getArtistAlert(keyword),
    enabled: enabled && keyword.trim().length > 0,
  });
}
