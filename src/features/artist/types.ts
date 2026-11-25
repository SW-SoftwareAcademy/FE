import type { ImageAsset } from "@/shared/types/image";

export type ArtistGenre = "illustration" | "webtoon" | "character" | "tradition" | "kpop";
export type ArtistActivity = "activeShip" | "departingSoon" | "newcomer";
export type GoodsType = "keyring" | "sticker" | "postcard" | "acrylicStand" | "etc";
export type ArtistSort = "recommended" | "followers" | "newest" | "activeShips";
export type ArtistViewMode = "list" | "grid";

export interface Artist {
  id: string;
  name: string;
  romanizedName: string;
  bio: string;
  avatar: ImageAsset;
  followerCount: number;
  activeShipCount: number;
  works: ImageAsset[];
  verified: boolean;
  genres: ArtistGenre[];
  // 로그인한 팬의 팔로우 여부 (서버 응답)
  following?: boolean;
  // 아래는 목 데이터 전용 (서버 목록에는 없다)
  activities?: ArtistActivity[];
  goodsTypes?: GoodsType[];
  joinedAt?: string;
  recommendScore?: number;
}

export interface ArtistFilter {
  genres: ArtistGenre[];
  activities: ArtistActivity[];
  goodsTypes: GoodsType[];
}

export interface ArtistListParams {
  keyword?: string;
  filter: ArtistFilter;
  sort: ArtistSort;
}

export interface ArtistListResponse {
  totalCount: number;
  artists: Artist[];
}

// 없는 작가 입점 알림 (서버 API 없음, 목)
export interface ArtistAlertState {
  waitingCount: number;
  alertRequested: boolean;
}

export const EMPTY_ARTIST_FILTER: ArtistFilter = { genres: [], activities: [], goodsTypes: [] };
