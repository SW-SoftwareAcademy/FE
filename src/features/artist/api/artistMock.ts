import type { Artist } from "@/features/artist/types";

const avatar = {
  harin: require("@/assets/images/common/mock/artists/harin.webp"),
  nuri: require("@/assets/images/common/mock/artists/nuri.webp"),
  daon: require("@/assets/images/common/mock/artists/daon.webp"),
  sodam: require("@/assets/images/common/mock/artists/sodam.webp"),
  haesol: require("@/assets/images/common/mock/artists/haesol.webp"),
  ara: require("@/assets/images/common/mock/artists/ara.webp"),
};

export const artwork = {
  palaceEaves: require("@/assets/images/common/mock/artworks/palace-eaves.webp"),
  leopardMinhwa: require("@/assets/images/common/mock/artworks/leopard-minhwa.webp"),
  dancheongPattern: require("@/assets/images/common/mock/artworks/dancheong-pattern.webp"),
  gatPortrait: require("@/assets/images/common/mock/artworks/gat-hanbok-portrait.webp"),
  moonJar: require("@/assets/images/common/mock/artworks/moon-jar.webp"),
  moonJarMuseum: require("@/assets/images/common/mock/artworks/moon-jar-museum.webp"),
  hanbokDoll: require("@/assets/images/common/mock/artworks/hanbok-doll-figure.webp"),
  redLantern: require("@/assets/images/common/mock/artworks/red-lantern.webp"),
  norigaeHanbok: require("@/assets/images/common/mock/artworks/norigae-hanbok.webp"),
  norigaeExhibit: require("@/assets/images/common/mock/artworks/norigae-exhibit.webp"),
  namsanNight: require("@/assets/images/common/mock/artworks/namsan-night-road.webp"),
  magpieTiger: require("@/assets/images/common/mock/artworks/magpie-tiger-minhwa.webp"),
  snowLandscape: require("@/assets/images/common/mock/artworks/snow-landscape-painting.webp"),
  genrePainting: require("@/assets/images/common/mock/artworks/genre-painting.webp"),
  talchumDance: require("@/assets/images/common/mock/artworks/talchum-dance.webp"),
  haechiStatue: require("@/assets/images/common/mock/artworks/haechi-statue.webp"),
  horsePainting: require("@/assets/images/common/mock/artworks/horse-painting.webp"),
  tigerMinhwa: require("@/assets/images/common/mock/artworks/tiger-minhwa.webp"),
};

export const goods = {
  dancheongTigerKeyring: require("@/assets/images/common/mock/goods/dancheong-tiger-keyring.webp"),
  moonRabbitKeyring: require("@/assets/images/common/mock/goods/moon-rabbit-acrylic-keyring.webp"),
  palaceNightSticker: require("@/assets/images/common/mock/goods/palace-night-sticker.webp"),
};

const BASE_ARTISTS: Artist[] = [
  {
    id: "harin",
    name: "하린",
    romanizedName: "ha-rin",
    bio: "단청과 민화의 색을 굿즈로 옮겨요",
    avatar: avatar.harin,
    followerCount: 1200,
    activeShipCount: 2,
    works: [artwork.palaceEaves, artwork.leopardMinhwa, artwork.dancheongPattern],
    verified: true,
    genres: ["tradition", "illustration"],
    activities: ["activeShip", "departingSoon"],
    goodsTypes: ["keyring", "sticker"],
    joinedAt: "2026-03-02",
    recommendScore: 98,
  },
  {
    id: "sodam",
    name: "소담",
    romanizedName: "so-dam",
    bio: "한복 입은 동물 캐릭터를 그려요",
    avatar: avatar.sodam,
    followerCount: 860,
    activeShipCount: 1,
    works: [artwork.palaceEaves, artwork.leopardMinhwa, artwork.dancheongPattern],
    verified: true,
    genres: ["character", "tradition"],
    activities: ["activeShip"],
    goodsTypes: ["keyring", "acrylicStand"],
    joinedAt: "2026-05-11",
    recommendScore: 95,
  },
  {
    id: "nuri",
    name: "누리",
    romanizedName: "nu-ri",
    bio: "달토끼와 설화 일러스트",
    avatar: avatar.nuri,
    followerCount: 2400,
    activeShipCount: 1,
    works: [artwork.palaceEaves, artwork.leopardMinhwa, artwork.dancheongPattern],
    verified: true,
    genres: ["illustration", "webtoon"],
    activities: ["activeShip"],
    goodsTypes: ["postcard", "sticker"],
    joinedAt: "2026-01-20",
    recommendScore: 93,
  },
  {
    id: "ara",
    name: "아라",
    romanizedName: "a-ra",
    bio: "노리개·매듭 일러스트",
    avatar: avatar.ara,
    followerCount: 640,
    activeShipCount: 1,
    works: [artwork.palaceEaves, artwork.leopardMinhwa, artwork.dancheongPattern],
    verified: true,
    genres: ["tradition", "illustration", "webtoon"],
    activities: ["activeShip", "newcomer"],
    goodsTypes: ["keyring", "etc"],
    joinedAt: "2026-10-28",
    recommendScore: 90,
  },
  {
    id: "haesol",
    name: "해솔",
    romanizedName: "hae-sol",
    bio: "탈춤 캐릭터 굿즈",
    avatar: avatar.haesol,
    followerCount: 1100,
    activeShipCount: 0,
    works: [artwork.talchumDance, artwork.norigaeHanbok, artwork.namsanNight],
    verified: true,
    genres: ["character", "kpop"],
    activities: [],
    goodsTypes: ["acrylicStand", "sticker"],
    joinedAt: "2026-07-09",
    recommendScore: 88,
  },
  {
    id: "daon",
    name: "다온",
    romanizedName: "da-on",
    bio: "궁궐 풍경 수채화",
    avatar: avatar.daon,
    followerCount: 530,
    activeShipCount: 0,
    works: [artwork.moonJarMuseum, artwork.haechiStatue, artwork.horsePainting],
    verified: true,
    genres: ["illustration"],
    activities: ["newcomer"],
    goodsTypes: ["postcard"],
    joinedAt: "2026-11-02",
    recommendScore: 85,
  },
];

export const ARTIST_BY_ID: Record<string, Artist> = Object.fromEntries(
  BASE_ARTISTS.map((artist) => [artist.id, artist]),
);

const GRID_WORKS: Record<string, Artist["works"]> = {
  nuri: [artwork.palaceEaves, artwork.tigerMinhwa, artwork.magpieTiger],
  harin: [artwork.gatPortrait, artwork.leopardMinhwa, artwork.moonJar],
  haesol: [artwork.talchumDance, artwork.norigaeHanbok, artwork.namsanNight],
  sodam: [artwork.redLantern, artwork.hanbokDoll, artwork.norigaeExhibit],
  ara: [artwork.genrePainting, artwork.snowLandscape, artwork.dancheongPattern],
  daon: [artwork.moonJarMuseum, artwork.haechiStatue, artwork.horsePainting],
};

export const getGridWorks = (artist: Artist) => GRID_WORKS[artist.id.split("-")[0]] ?? artist.works;

export const TOTAL_ARTIST_COUNT = 128;

export const ALL_ARTISTS: Artist[] = Array.from({ length: TOTAL_ARTIST_COUNT }, (_, index) => {
  const base = BASE_ARTISTS[index % BASE_ARTISTS.length];
  if (index < BASE_ARTISTS.length) return base;

  return {
    ...base,
    id: `${base.id}-${index}`,
    followerCount: Math.max(80, base.followerCount - index * 7),
    recommendScore: base.recommendScore - Math.floor(index / BASE_ARTISTS.length) * 3,
  };
});
