import type { FollowingStory } from "@/features/news/types";

export type NewsListTarget =
  | { pathname: "/artists/[artistId]"; params: { artistId: string; tab: "posts" | "ships" } }
  | { pathname: "/following" };

// 소식 '모두 보기' 로 이동할 곳
// 항목이 모두 한 작가 것이면 그 작가 프로필의 게시물·나룻배 목록, 아니면 팔로잉 작가 목록에서 작가를 고르게 한다
// artistNames 가 없으면 팔로우 작가 전체를 기준으로 본다
// (피드의 열린 항목에는 작가 이름만 있어서 팔로우 작가 줄의 이름으로 작가 id 를 찾는다)
export const newsListTarget = (
  stories: FollowingStory[],
  tab: "posts" | "ships",
  artistNames?: string[],
): NewsListTarget => {
  const names = artistNames && new Set(artistNames);
  const candidates = names ? stories.filter((story) => names.has(story.name)) : stories;
  const single = candidates.length === 1 && (!names || names.size === 1);

  return single
    ? { pathname: "/artists/[artistId]", params: { artistId: candidates[0].artistId, tab } }
    : { pathname: "/following" };
};
