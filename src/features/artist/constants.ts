import type { ArtistActivity, ArtistGenre, ArtistSort, GoodsType } from "@/features/artist/types";

export const GENRE_LABEL: Record<ArtistGenre, string> = {
  illustration: "일러스트",
  webtoon: "웹툰",
  character: "캐릭터",
  tradition: "한국 전통 소재",
  kpop: "K-pop",
};

export const ACTIVITY_LABEL: Record<ArtistActivity, string> = {
  activeShip: "진행 중인 배 있음",
  departingSoon: "곧 출항 (D-3 이내)",
  newcomer: "새로 온 작가",
};

export const GOODS_TYPE_LABEL: Record<GoodsType, string> = {
  keyring: "키링",
  sticker: "스티커",
  postcard: "엽서",
  acrylicStand: "아크릴 스탠드",
  etc: "기타",
};

export const SORT_LABEL: Record<ArtistSort, string> = {
  recommended: "추천순",
  followers: "팔로워 많은 순",
  newest: "새로 온 순",
  activeShips: "진행 중인 배 많은 순",
};
