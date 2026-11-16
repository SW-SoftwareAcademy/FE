import type { ImageAsset } from "@/shared/types/image";

export type OpenItemKind = "survey" | "recruiting";

export interface OpenItem {
  id: string;
  kind: OpenItemKind;
  dDay: number;
  title: string;
  artistName: string;
  image: ImageAsset;
  respondentCount?: number;
  requestedQuantity?: number;
  currentQuantity?: number;
  goalQuantity?: number;
  responded?: boolean;
  boardingNumber?: number;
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
  images: ImageAsset[];
  imageFit?: "cover" | "contain";
  linked?: LinkedItem;
  likeCount: number;
  commentCount: number;
}

export interface NewsFeedResponse {
  stories: FollowingStory[];
  openItems: OpenItem[];
  openItemTotalCount: number;
  posts: NewsPost[];
}
