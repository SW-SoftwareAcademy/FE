import { daysLeftUntil, formatShortDotDate } from "@/features/coproduction/lib/deadline";
import type {
  ArtistRankingResponse,
  ArtistRankingType,
  CoproductionRankingPeriod,
  CoproductionRankingResponse,
  RankChange,
} from "@/features/ranking/types";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import type {
  RankingResponsesArtistRank as ArtistRank,
  RankingResponsesArtists as Artists,
  GetArtistRankingsCriteria,
  GetProjectRankingsPeriod,
  RankingResponsesProjects as Projects,
} from "@/shared/api/generated/model";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { formatCount } from "@/shared/lib/format";
import { tr } from "@/shared/i18n";
import { translated } from "@/shared/lib/translation";

export const RANKING_CRITERIA: Record<ArtistRankingType, GetArtistRankingsCriteria> = {
  followerGrowth: "FOLLOWER_GROWTH",
  mostBoarded: "BOARDING",
  newcomer: "NEW_ARTIST",
};

export const RANKING_PERIOD: Record<CoproductionRankingPeriod, GetProjectRankingsPeriod> = {
  realtime: "REALTIME",
  weekly: "WEEKLY",
  monthly: "MONTHLY",
};

const toCountry = (code?: string): CountryCode =>
  code && code in COUNTRY_LABEL ? (code as CountryCode) : "ALL";

const toChange = (type?: string, value?: number): RankChange => {
  if ((type === "UP" || type === "DOWN") && value) {
    return { type: type === "UP" ? "up" : "down", amount: value };
  }

  return type === "NEW" ? { type: "new" } : { type: "same" };
};

const METRIC: Record<ArtistRankingType, (value: number) => string> = {
  followerGrowth: (value) => tr("팔로워 +{{n}}", { n: formatCount(value) }),
  mostBoarded: (value) => tr("탑승 {{n}}개", { n: formatCount(value) }),
  newcomer: (value) => tr("팔로워 +{{n}}", { n: formatCount(value) }),
};

const toArtistEntry = (row: ArtistRank, type: ArtistRankingType) => ({
  rank: row.rank ?? 0,
  change: toChange(row.changeType, row.changeValue),
  artist: {
    id: String(row.artist?.artistId ?? ""),
    name: row.artist?.name ?? "",
    bio: translated(row.artist?.translation, "introduction", row.artist?.introduction) ?? "",
    avatar: resolveFileUrl(row.artist?.profileImageUrl) ?? "",
    verified: row.artist?.verified ?? false,
    following: row.following,
  },
  metricLabel: METRIC[type](row.metricValue ?? 0),
});

export const toArtistRanking = (data: Artists, type: ArtistRankingType): ArtistRankingResponse => {
  const period =
    data.periodStart && data.periodEnd
      ? `${formatShortDotDate(data.periodStart)} ~ ${formatShortDotDate(data.periodEnd)} · `
      : "";

  return {
    requestedCountry: toCountry(data.requestedCountryCode),
    appliedCountry: toCountry(data.appliedCountryCode),
    periodLabel: tr("{{period}}매주 월요일 갱신", { period }),
    fallbackToAll: data.fallbackToAll ?? false,
    entries: (data.rankings ?? []).map((row) => toArtistEntry(row, type)),
  };
};

export const toCoproductionRanking = (data: Projects): CoproductionRankingResponse => ({
  requestedCountry: toCountry(data.requestedCountryCode),
  appliedCountry: toCountry(data.appliedCountryCode),
  fallbackToAll: data.fallbackToAll ?? false,
  entries: (data.rankings ?? []).map((row) => ({
    rank: row.rank ?? 0,
    change: toChange(row.changeType, row.changeValue),
    id: String(row.project?.projectId ?? ""),
    title: translated(row.project?.translation, "title", row.project?.title) ?? "",
    artistName: row.project?.artistName ?? "",
    image: resolveFileUrl(row.project?.thumbnailUrl) ?? "",
    currentQuantity: row.project?.currentQuantity ?? 0,
    goalQuantity: row.project?.goalQuantity ?? 0,
    achievementRate: row.project?.achievementRate ?? undefined,
    dDay: daysLeftUntil(row.project?.deadline),
  })),
});
