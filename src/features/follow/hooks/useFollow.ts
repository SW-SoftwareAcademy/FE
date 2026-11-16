import { useFollowStore } from "@/features/follow/store/followStore";

export default function useFollow(artistId: string) {
  const isFollowing = useFollowStore((state) => state.followingIds.includes(artistId));
  const toggleFollow = useFollowStore((state) => state.toggleFollow);

  return { isFollowing, toggle: () => toggleFollow(artistId) };
}
