import type {
  FollowingStory,
  LinkedItem,
  NewsPost,
  OpenItem,
  OpenItemKind,
} from "@/features/news/types";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import type {
  FollowedArtistResponse,
  PostFeedOpenItem as OpenItemDto,
  PostFeedOpenSurvey,
  PostLink,
  PostView,
} from "@/shared/api/generated/model";
import { daysUntil, toIsoDate } from "@/shared/lib/deadline";
import { originalOf, translated } from "@/shared/lib/translation";

const toImage = (url?: string | null) => resolveFileUrl(url) ?? "";

const toKind = (type?: string): OpenItemKind => (type === "SURVEY" ? "survey" : "recruiting");

const LINK_TEXT = {
  survey: { label: "수요조사", open: "응답하기" },
  recruiting: { label: "공동제작 모집", open: "탑승하기" },
} as const;

export const toLinkedItem = (link?: PostLink): LinkedItem | undefined => {
  if (link?.id === undefined) return undefined;

  const kind = toKind(link.type);
  const dDay = daysUntil(link.deadline);
  const isOpen = dDay !== undefined && dDay >= 0;

  return {
    kind,
    targetId: String(link.id),
    // 마감이 지난 항목은 D-day 없이 보러 가기만
    label: isOpen
      ? `${LINK_TEXT[kind].label} · D-${dDay}`
      : kind === "survey"
        ? "수요조사"
        : "공동제작",
    title: translated(link.translation, "title", link.title) ?? "",
    image: toImage(link.thumbnailUrl),
    actionLabel: isOpen ? LINK_TEXT[kind].open : "보기",
  };
};

export const toNewsPost = (post: PostView): NewsPost => ({
  id: String(post.postId ?? ""),
  artistId: String(post.artist?.artistId ?? ""),
  artistName: post.artist?.name ?? "",
  artistAvatar: toImage(post.artist?.profileImageUrl),
  createdAt: toIsoDate(post.createdAt),
  content: translated(post.translation, "content", post.content) ?? "",
  contentOriginal: originalOf(post.translation, "content", post.content),
  images: (post.imageUrls ?? []).flatMap((url) => resolveFileUrl(url) ?? []),
  linked: toLinkedItem(post.link),
  likeCount: post.likeCount ?? 0,
  commentCount: post.commentCount ?? 0,
  liked: post.liked,
});

const isSurvey = (item: OpenItemDto): item is PostFeedOpenSurvey => item.type === "SURVEY";

export const toOpenItem = (item: OpenItemDto): OpenItem => {
  const base = {
    title: translated(item.translation, "title", item.title) ?? "",
    artistId: item.artistId != null ? String(item.artistId) : "",
    artistName: item.artistName ?? "",
    image: toImage(item.thumbnailUrl),
    dDay: Math.max(0, daysUntil(item.deadline) ?? 0),
  };

  if (isSurvey(item)) {
    return {
      ...base,
      id: String(item.surveyId ?? ""),
      kind: "survey",
      respondentCount: item.respondentCount ?? 0,
      requestedQuantity: item.requestedQuantity ?? 0,
      responded: (item.myResponseQuantity ?? 0) > 0,
    };
  }

  return {
    ...base,
    id: String(item.projectId ?? ""),
    kind: "recruiting",
    currentQuantity: item.currentQuantity ?? 0,
    goalQuantity: item.goalQuantity ?? 0,
    boardingNumber: item.myParticipation?.boardingNumber,
  };
};

// 팔로우한 작가 줄: 새 게시물이 있으면 테두리 표시
// 새 공동제작 표시(coproduction)는 응답에 구분 값이 없어 쓰지 않는다
export const toFollowingStory = (artist: FollowedArtistResponse): FollowingStory => ({
  artistId: String(artist.artistId ?? ""),
  name: artist.name ?? "",
  avatar: toImage(artist.profileImageUrl),
  badge: artist.hasNewPost ? "post" : null,
});
