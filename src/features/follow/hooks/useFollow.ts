import { useMutation } from "@tanstack/react-query";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import { changeFollow } from "@/features/follow/lib/changeFollow";
import { useFollowStateStore } from "@/features/follow/store/followStateStore";
import { useFollowStore } from "@/features/follow/store/followStore";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { toServerId } from "@/shared/api/serverId";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

interface FollowVariables {
  id: number;
  follow: boolean;
}

// artistId 가 서버 숫자 id 면 서버에 팔로우를 보내고, 목 데이터 id 면 기존 목 저장소를 쓴다
// (아직 목 데이터인 화면이 같은 버튼을 쓰기 때문)
export default function useFollow(artistId: string, serverFollowing?: boolean) {
  const serverId = toServerId(artistId);
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const mockFollowing = useFollowStore((state) => state.followingIds.includes(artistId));
  const toggleMockFollow = useFollowStore((state) => state.toggleFollow);
  const override = useFollowStateStore((state) => state.overrides[artistId]);

  const following = serverId === undefined ? mockFollowing : (override ?? serverFollowing ?? false);

  // 낙관 갱신·실패 복구·관련 화면 캐시 갱신은 changeFollow 가 한다
  const mutation = useMutation({
    mutationFn: ({ id, follow }: FollowVariables) => changeFollow(id, follow),
    onError: (error) => {
      useToastStore
        .getState()
        .show(getApiErrorMessage(error, "팔로우를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요"));
    },
  });

  return {
    isFollowing: isLoggedIn && following,
    toggle: () => {
      if (!requireLogin("로그인하고 작가를 팔로우해요")) return false;
      if (serverId === undefined) {
        toggleMockFollow(artistId);
        return true;
      }
      if (mutation.isPending) return false;

      mutation.mutate({ id: serverId, follow: !following });
      return true;
    },
  };
}
