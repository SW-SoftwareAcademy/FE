import { useQuery } from "@tanstack/react-query";
import { getNewsFeed } from "@/features/news/api/newsApi";
import { useFollowStore } from "@/features/follow/store/followStore";

export default function useNewsFeedQuery() {
  const followingIds = useFollowStore((state) => state.followingIds);

  return useQuery({
    queryKey: ["news", "feed", followingIds.length === 0],
    queryFn: () => getNewsFeed(followingIds),
  });
}
