import { ALL_ARTISTS, ARTIST_BY_ID } from "@/features/artist/api/artistMock";
import type {
  Artist,
  ArtistFilter,
  ArtistListParams,
  ArtistListResponse,
  ArtistSearchResponse,
  ArtistSort,
} from "@/features/artist/types";
import { delay } from "@/shared/lib/mock";

const alertKeywords = new Map<string, number>();

const matchesFilter = (artist: Artist, filter: ArtistFilter) =>
  (filter.genres.length === 0 || filter.genres.some((genre) => artist.genres.includes(genre))) &&
  (filter.activities.length === 0 ||
    filter.activities.some((activity) => artist.activities.includes(activity))) &&
  (filter.goodsTypes.length === 0 ||
    filter.goodsTypes.some((type) => artist.goodsTypes.includes(type)));

const matchesKeyword = (artist: Artist, keyword: string) => {
  const normalized = keyword.trim().toLowerCase();
  if (!normalized) return true;

  return (
    artist.name.includes(normalized) ||
    artist.romanizedName.includes(normalized) ||
    artist.bio.toLowerCase().includes(normalized)
  );
};

const SORTERS: Record<ArtistSort, (a: Artist, b: Artist) => number> = {
  recommended: (a, b) => b.recommendScore - a.recommendScore,
  followers: (a, b) => b.followerCount - a.followerCount,
  newest: (a, b) => b.joinedAt.localeCompare(a.joinedAt),
  activeShips: (a, b) => b.activeShipCount - a.activeShipCount,
};

export const getArtists = async ({
  keyword = "",
  filter,
  sort,
}: ArtistListParams): Promise<ArtistListResponse> => {
  await delay();

  const artists = ALL_ARTISTS.filter(
    (artist) => matchesFilter(artist, filter) && matchesKeyword(artist, keyword),
  ).sort(SORTERS[sort]);

  return { totalCount: artists.length, artists };
};

export const countArtists = (filter: ArtistFilter) =>
  ALL_ARTISTS.filter((artist) => matchesFilter(artist, filter)).length;

export const getUpcomingArtists = async (): Promise<Artist[]> => {
  await delay();

  return [ARTIST_BY_ID.harin, ARTIST_BY_ID.nuri, ARTIST_BY_ID.sodam];
};

export const getSuggestedArtists = async (limit: number): Promise<Artist[]> => {
  await delay(300);

  return ["harin", "sodam", "nuri", "daon", "haesol", "ara"]
    .map((id) => ARTIST_BY_ID[id])
    .slice(0, limit);
};

export const searchArtists = async (keyword: string): Promise<ArtistSearchResponse> => {
  await delay();

  const artists = ALL_ARTISTS.slice(0, 6).filter((artist) => matchesKeyword(artist, keyword));

  return {
    keyword,
    artists,
    waitingCount: alertKeywords.get(keyword) ?? 12,
    alertRequested: alertKeywords.has(keyword),
  };
};

export const requestArtistAlert = async (keyword: string): Promise<{ waitingCount: number }> => {
  await delay(300);

  const waitingCount = (alertKeywords.get(keyword) ?? 12) + 1;
  alertKeywords.set(keyword, waitingCount);

  return { waitingCount };
};
