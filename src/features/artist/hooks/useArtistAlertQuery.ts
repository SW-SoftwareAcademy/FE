import { useQuery } from "@tanstack/react-query";
import { getArtistAlert } from "@/features/artist/api/artistApi";
import { artistQueryKeys } from "@/features/artist/hooks/artistQueryKeys";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 검색어별로 키가 달라 이전 검색어 응답이 지금 화면을 덮지 않는다 (바뀌면 이전 요청은 취소)
export default function useArtistAlertQuery(keyword: string, enabled: boolean) {
  const memberId = useSessionStore((state) =>
    state.isLoggedIn ? state.user?.memberId : undefined,
  );
  const name = keyword.trim();

  return useQuery({
    queryKey: artistQueryKeys.alert(name, memberId),
    queryFn: ({ signal }) => getArtistAlert(name, signal),
    enabled: enabled && name.length > 0,
  });
}
