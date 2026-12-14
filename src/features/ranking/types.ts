import type { CountryCode } from "@/shared/constants/country";
import type { ImageAsset } from "@/shared/types/image";

export type ArtistRankingType = "followerGrowth" | "mostBoarded" | "newcomer";
export type CoproductionRankingPeriod = "realtime" | "weekly" | "monthly";
export type RankChange =
  { type: "up" | "down"; amount: number } | { type: "new" } | { type: "same" };

export interface RankedArtist {
  id: string;
  name: string;
  bio: string;
  avatar: ImageAsset;
  verified: boolean;
  // 서버가 알려 준 내 팔로우 여부 (비로그인이면 없음)
  following?: boolean;
}

export interface ArtistRankEntry {
  rank: number;
  change: RankChange;
  artist: RankedArtist;
  metricLabel: string;
}

export interface ArtistRankingResponse {
  requestedCountry: CountryCode;
  appliedCountry: CountryCode;
  periodLabel: string;
  fallbackToAll: boolean;
  entries: ArtistRankEntry[];
}

export interface CoproductionRankEntry {
  rank: number;
  change: RankChange;
  id: string;
  title: string;
  artistName: string;
  image: ImageAsset;
  currentQuantity: number;
  goalQuantity: number;
  // 목표 금액 대비 달성률(%)
  achievementRate?: number;
  dDay: number;
}

export interface CoproductionRankingResponse {
  requestedCountry: CountryCode;
  appliedCountry: CountryCode;
  fallbackToAll: boolean;
  entries: CoproductionRankEntry[];
}
