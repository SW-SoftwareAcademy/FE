import { requireLogin } from "@/features/auth/store/loginGateStore";
import { useFollowStore } from "@/features/follow/store/followStore";
import { useSessionStore } from "@/shared/stores/sessionStore";

export default function useFollow(artistId: string) {
  const following = useFollowStore((state) => state.followingIds.includes(artistId));
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const toggleFollow = useFollowStore((state) => state.toggleFollow);

  return {
    isFollowing: isLoggedIn && following,
    toggle: () => {
      if (!requireLogin("로그인하고 작가를 팔로우해요")) return false;
      toggleFollow(artistId);
      return true;
    },
  };
}
