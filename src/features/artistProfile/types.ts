import type { Artist } from "@/features/artist/types";
import type { Survey } from "@/features/survey/types";
import type { ImageAsset } from "@/shared/types/image";

export type ProfileTab = "posts" | "ships" | "reviews" | "about";
export type ShipStatus = "recruiting" | "paying" | "producing" | "shipped";

export interface ArtistPost {
  id: string;
  createdAt: string;
  images: ImageAsset[];
  content: string;
  // 기계 번역됐을 때만 있는 원문 (원문 보기)
  contentOriginal?: string;
  likeCount: number;
  commentCount: number;
  // 로그인한 팬의 좋아요 여부 (서버 응답)
  liked?: boolean;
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
  // 서버 금액(원)·달성률. 없으면 단가×수량으로 계산
  goalAmount?: number;
  fundedAmount?: number;
  // 서버가 표시 통화로 환산한 단가 · 목표 · 모은 금액 문구. 없으면 원화로 보여 준다
  priceText?: string;
  goalText?: string;
  fundedText?: string;
  achievementRate?: number;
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
  // 기계 번역됐을 때만 있는 원문 (원문 보기)
  contentOriginal?: string;
  goodsTitle: string;
  goodsImage: ImageAsset;
  createdAt: string;
  helpfulCount: number;
  // 내가 도움돼요를 눌렀는지 (서버 응답)
  helpful?: boolean;
  photos?: string[];
  mine?: boolean;
}

export interface ReviewSummary {
  totalCount: number;
  scores: ReviewScore[];
}

// *Original: 기계 번역됐을 때만 있는 원문 (원문 보기). 캐릭터 이름은 번역하지 않는다
export interface ArtistAbout {
  introduction: string;
  introductionOriginal?: string;
  worldview: string;
  worldviewOriginal?: string;
  keywords: { title: string; description: string; descriptionOriginal?: string }[];
}

export interface ArtistProfileResponse {
  artist: Artist;
  coverImage: ImageAsset;
  posts: ArtistPost[];
  ships: ArtistShip[];
  surveys: Survey[];
  reviewSummary: ReviewSummary;
  reviews: ArtistReview[];
  about: ArtistAbout;
  channels: ArtistChannels;
}

export interface ExternalChannel {
  type: "discord" | "openChat";
  url: string;
}

// 작가가 공개한 채널만 온다
export interface ArtistChannels {
  discord?: ExternalChannel & { memberCount: number };
  openChat?: ExternalChannel & { memberCount: number };
}

export interface FollowNotificationSetting {
  newShip: boolean;
  production: boolean;
}

// 팬이 보는 작가 프로필 머리·소개 (탭 목록은 탭마다 따로 불러온다)
export interface ArtistProfileView {
  artist: Artist;
  coverImage: ImageAsset;
  about: ArtistAbout;
  channels: ArtistChannels;
  followNotification?: FollowNotificationSetting;
}
