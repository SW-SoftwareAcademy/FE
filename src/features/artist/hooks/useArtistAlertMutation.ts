import { useMutation, useQueryClient } from "@tanstack/react-query";
import { requestArtistAlert } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";
import type { ArtistAlertState } from "@/features/artist/types";

export default function useArtistAlertMutation(keyword: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => requestArtistAlert(keyword),
    onSuccess: ({ waitingCount }) => {
      queryClient.setQueryData<ArtistAlertState>(artistQueryKeys.alert(keyword), {
        waitingCount,
        alertRequested: true,
      });
    },
  });
}
