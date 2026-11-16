import { useMutation, useQueryClient } from "@tanstack/react-query";
import { requestArtistAlert } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";
import type { ArtistSearchResponse } from "@/features/artist/types";

export default function useArtistAlertMutation(keyword: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => requestArtistAlert(keyword),
    onSuccess: ({ waitingCount }) => {
      queryClient.setQueryData<ArtistSearchResponse>(artistQueryKeys.search(keyword), (prev) =>
        prev ? { ...prev, waitingCount, alertRequested: true } : prev,
      );
    },
  });
}
