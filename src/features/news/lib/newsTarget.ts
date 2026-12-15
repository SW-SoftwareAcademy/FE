import type { FollowingStory } from "@/features/news/types";

export type NewsListTarget =
  | { pathname: "/artists/[artistId]"; params: { artistId: string; tab: "posts" | "ships" } }
  | { pathname: "/following" };

// 소식 '모두 보기' 로 이동할 곳
// 항목이 모두 한 작가 것이면 그 작가 프로필의 게시물·나룻배 목록, 아니면 팔로잉 작가 목록에서 작가를 고르게 한다
// artistIds(피드 열린 항목의 서버 artistId)가 없으면 팔로우 작가 전체를 기준으로 본다
export const newsListTarget = (
  stories: FollowingStory[],
  tab: "posts" | "ships",
  artistIds?: string[],
): NewsListTarget => {
  if (artistIds) {
    const ids = new Set(artistIds);
    const [only] = ids;
    // artistId 가 빠진 항목이 있으면 어느 작가인지 몰라 팔로잉 목록으로 보낸다
    return ids.size === 1 && only
      ? { pathname: "/artists/[artistId]", params: { artistId: only, tab } }
      : { pathname: "/following" };
  }

  return stories.length === 1 && stories[0].artistId
    ? { pathname: "/artists/[artistId]", params: { artistId: stories[0].artistId, tab } }
    : { pathname: "/following" };
};
