import type { Artist } from "@/features/artist/types";
import type { CountryCode } from "@/shared/constants/country";
import type { ImageAsset } from "@/shared/types/image";

export type ArtistRankingType = "followerGrowth" | "mostBoarded" | "newcomer";
export type CoproductionRankingPeriod = "realtime" | "weekly" | "monthly";
export type RankChange =
  { type: "up" | "down"; amount: number } | { type: "new" } | { type: "same" };

export interface ArtistRankEntry {
  rank: number;
  change: RankChange;
  artist: Artist;
  metricLabel: string;
}

export interface ArtistRankingResponse {
  requestedCountry: CountryCode;
  appliedCountry: CountryCode;
  periodLabel: string;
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
  dDay: number;
}

export interface CoproductionRankingResponse {
  requestedCountry: CountryCode;
  appliedCountry: CountryCode;
  entries: CoproductionRankEntry[];
}
