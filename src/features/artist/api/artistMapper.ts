import type {
  Artist,
  ArtistActivity,
  ArtistGenre,
  ArtistListParams,
  ArtistSort,
  GoodsType,
} from "@/features/artist/types";
import type {
  ArtistListItem,
  GetArtistsParams,
  GetArtistsSort,
  GoodsProposalRequestGoodsType,
} from "@/shared/api/generated/model";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { translated } from "@/shared/lib/translation";

export const GENRE_CODE: Record<ArtistGenre, string> = {
  illustration: "ILLUSTRATION",
  webtoon: "WEBTOON",
  character: "CHARACTER",
  tradition: "KOREAN_TRADITIONAL",
  kpop: "KPOP",
};

const ACTIVITY_CODE: Record<ArtistActivity, string> = {
  activeShip: "HAS_ACTIVE_PROJECT",
  departingSoon: "DEPARTING_SOON",
  newcomer: "NEW_ARTIST",
};

export const GOODS_TYPE_CODE: Record<GoodsType, GoodsProposalRequestGoodsType> = {
  keyring: "KEYRING",
  sticker: "STICKER",
  postcard: "POSTCARD",
  acrylicStand: "ACRYLIC_STAND",
  etc: "OTHER",
};

const SORT_CODE: Record<ArtistSort, GetArtistsSort> = {
  recommended: "RECOMMENDED",
  followers: "FOLLOWERS",
  newest: "NEWEST",
  activeShips: "ACTIVE_PROJECTS",
};

const GENRE_BY_CODE = Object.fromEntries(
  Object.entries(GENRE_CODE).map(([genre, code]) => [code, genre as ArtistGenre]),
);

// 서버 장르 코드 → 화면 장르 (모르는 코드는 버린다)
export const toArtistGenres = (codes?: string[]) =>
  (codes ?? []).flatMap((code) => (GENRE_BY_CODE[code] ? [GENRE_BY_CODE[code]] : []));

const joinCodes = <T extends string>(values: T[], codes: Record<T, string>) =>
  values.length > 0 ? values.map((value) => codes[value]).join(",") : undefined;

// 화면 검색·필터·정렬 → 작가 목록 요청 파라미터
export const toArtistListParams = ({
  keyword,
  filter,
  sort,
}: ArtistListParams): GetArtistsParams => ({
  keyword: keyword?.trim() || undefined,
  genres: joinCodes(filter.genres, GENRE_CODE),
  activityStatuses: joinCodes(filter.activities, ACTIVITY_CODE),
  goodsTypes: joinCodes(filter.goodsTypes, GOODS_TYPE_CODE),
  sort: SORT_CODE[sort],
});

export const toArtist = (item: ArtistListItem): Artist => ({
  id: String(item.artistId ?? ""),
  name: item.name ?? "",
  romanizedName: item.romanizedName ?? "",
  // 목록 한 줄 소개는 번역문만 (원문 보기는 프로필 소개 탭에서)
  bio: translated(item.translation, "introduction", item.introduction) ?? "",
  avatar: resolveFileUrl(item.profileImageUrl) ?? "",
  followerCount: item.followerCount ?? 0,
  activeShipCount: item.activeProjectCount ?? 0,
  works: (item.previewImageUrls ?? []).flatMap((url) => resolveFileUrl(url) ?? []),
  verified: item.verified ?? false,
  // 목록 응답에는 장르가 없다
  genres: [],
  following: item.following,
});
