import { toFollowingStory, toNewsPost, toOpenItem } from "@/features/news/api/newsMapper";
import type { NewsFeedResponse } from "@/features/news/types";
import { useGetPostFeedInfinite } from "@/shared/api/generated/artist-post/artist-post";
import { useGetMyFollowings } from "@/shared/api/generated/member/member";
import { isForbidden } from "@/shared/api/apiError";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { useSessionStore } from "@/shared/stores/sessionStore";

const STORY_LIMIT = 20;

const EMPTY_FEED: NewsFeedResponse = {
  followingCount: 0,
  stories: [],
  openItems: [],
  openItemTotalCount: 0,
  posts: [],
};

// 팔로우한 작가 소식 (최근 7일, 무한 스크롤) + 위쪽 팔로우 작가 줄
// 로그인하지 않으면 팔로우가 없는 상태로 보여 준다
export default function useNewsFeedQuery() {
  // 팬 API 는 구매자 모드에서만 부른다 (작가 모드 화면 뒤에 남은 팬 탭이 계속 부르지 않게)
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn && state.mode === "fan");

  const feed = useGetPostFeedInfinite<Omit<NewsFeedResponse, "stories">>(undefined, {
    query: {
      ...pageInfiniteOptions,
      enabled: isLoggedIn,
      select: ({ pages }) => ({
        followingCount: pages[0]?.followingCount ?? 0,
        openItems: (pages[0]?.openItems?.items ?? []).map(toOpenItem),
        openItemTotalCount: pages[0]?.openItems?.totalCount ?? 0,
        posts: flattenPages(pages).map(toNewsPost),
      }),
    },
  });

  const stories = useGetMyFollowings(
    { size: STORY_LIMIT },
    {
      query: {
        enabled: isLoggedIn,
        select: (data) => (data.content ?? []).map(toFollowingStory),
      },
    },
  );

  // 작가 계정은 서버가 403 → 팔로우한 작가가 없는 상태로 보여 준다
  const forbidden = isForbidden(feed.error);
  const data: NewsFeedResponse | undefined =
    !isLoggedIn || forbidden
      ? EMPTY_FEED
      : feed.data && { ...feed.data, stories: stories.data ?? [] };

  return {
    data,
    error: forbidden ? null : feed.error,
    isPending: isLoggedIn && feed.isPending,
    isError: feed.isError && !forbidden,
    refetch: feed.refetch,
    hasNextPage: feed.hasNextPage,
    isFetchingNextPage: feed.isFetchingNextPage,
    fetchNextPage: feed.fetchNextPage,
  };
}
