import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setArtistAlert } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";
import type { ArtistAlertState } from "@/features/artist/types";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 기다리기 신청(true)·취소(false) 후 그 이름의 서버 count·waiting 으로 맞추고 다시 조회한다
export default function useArtistAlertMutation(keyword: string) {
  const queryClient = useQueryClient();
  const memberId = useSessionStore((state) =>
    state.isLoggedIn ? state.user?.memberId : undefined,
  );
  const name = keyword.trim();

  return useMutation({
    mutationFn: (wait: boolean) => setArtistAlert(name, wait),
    onSuccess: (state) => {
      queryClient.setQueryData<ArtistAlertState>(artistQueryKeys.alert(name, memberId), state);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: artistQueryKeys.alertAll }),
  });
}
