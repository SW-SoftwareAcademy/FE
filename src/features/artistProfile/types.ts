import type { Artist } from "@/features/artist/types";
import type { Survey } from "@/features/survey/types";
import type { ImageAsset } from "@/shared/types/image";

export type ProfileTab = "posts" | "ships" | "reviews" | "about";
export type ShipStatus = "recruiting" | "sailing" | "completed";

export interface ArtistPost {
  id: string;
  createdAt: string;
  images: ImageAsset[];
  content: string;
  likeCount: number;
  commentCount: number;
}

export interface ArtistShip {
  id: string;
  status: ShipStatus;
  title: string;
  image: ImageAsset;
  deadlineLabel: string;
  price: number;
  goalQuantity: number;
  currentQuantity: number;
  countryLabel: string;
  shipCount: number;
  boardingNumber?: number;
  departedLabel?: string;
}

export type ReviewScoreKey = "goods" | "schedule" | "communication";

export interface ReviewScore {
  key: ReviewScoreKey;
  label: string;
  value: string;
  percent: number;
}

export interface ArtistReview {
  id: string;
  nickname: string;
  boardedCount: number;
  reviewCount: number;
  scores: { label: string; value: string }[];
  content: string;
  goodsTitle: string;
  goodsImage: ImageAsset;
  createdAt: string;
  helpfulCount: number;
  photos?: string[];
  mine?: boolean;
}

export interface ArtistAbout {
  introduction: string;
  worldview: string;
  keywords: { title: string; description: string }[];
}

export interface ArtistProfileResponse {
  artist: Artist;
  coverImage: ImageAsset;
  posts: ArtistPost[];
  ships: ArtistShip[];
  surveys: Survey[];
  reviewSummary: { totalCount: number; scores: ReviewScore[] };
  reviews: ArtistReview[];
  about: ArtistAbout;
  channels: {
    discord: ExternalChannel & { memberCount: number };
    openChat: ExternalChannel & { memberCount: number };
  };
}

export interface ExternalChannel {
  type: "discord" | "openChat";
  url: string;
}
