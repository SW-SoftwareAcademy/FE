import { toMyProfile } from "@/features/mypage/lib/toMyProfile";
import { useGetMe } from "@/shared/api/generated/member/member";
import { STALE_TIME } from "@/shared/api/queryClient";
import { useSessionStore } from "@/shared/stores/sessionStore";

export default function useMyProfileQuery() {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);

  return useGetMe({
    query: { enabled: isLoggedIn, select: toMyProfile, staleTime: STALE_TIME.long },
  });
}
