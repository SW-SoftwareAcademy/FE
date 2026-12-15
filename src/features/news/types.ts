import type { ImageAsset } from "@/shared/types/image";

export type OpenItemKind = "survey" | "recruiting";

export interface OpenItem {
  id: string;
  kind: OpenItemKind;
  dDay: number;
  title: string;
  // 서버 artistId (없으면 빈 값)
  artistId: string;
  artistName: string;
  image: ImageAsset;
  respondentCount?: number;
  requestedQuantity?: number;
  currentQuantity?: number;
  goalQuantity?: number;
  boardingNumber?: number;
  // 내가 이미 응답한 수요조사인지 (서버 응답)
  responded?: boolean;
}

export type StoryBadge = "post" | "coproduction" | null;

export interface FollowingStory {
  artistId: string;
  name: string;
  avatar: ImageAsset;
  badge: StoryBadge;
}

export interface LinkedItem {
  kind: OpenItemKind;
  targetId: string;
  label: string;
  title: string;
  image: ImageAsset;
  actionLabel: string;
}

export interface NewsPost {
  id: string;
  artistId: string;
  artistName: string;
  artistAvatar: ImageAsset;
  createdAt: string;
  content: string;
  // 기계 번역됐을 때만 있는 원문 (원문 보기)
  contentOriginal?: string;
  images: ImageAsset[];
  imageFit?: "cover" | "contain";
  linked?: LinkedItem;
  likeCount: number;
  commentCount: number;
  liked?: boolean;
}

export interface NewsFeedResponse {
  followingCount: number;
  stories: FollowingStory[];
  openItems: OpenItem[];
  openItemTotalCount: number;
  posts: NewsPost[];
}
