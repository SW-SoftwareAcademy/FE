import { ARTIST_BY_ID, artwork } from "@/features/artist/api/artistMock";
import type {
  ArtistRankingResponse,
  ArtistRankingType,
  CoproductionRankingPeriod,
  CoproductionRankingResponse,
  RankChange,
} from "@/features/ranking/types";
import type { CountryCode } from "@/shared/constants/country";
import { formatCount } from "@/shared/lib/format";
import { delay } from "@/shared/lib/mock";

const COUNTRIES_WITH_DATA: CountryCode[] = ["JP", "US", "ALL"];

const resolveCountry = (country: CountryCode): CountryCode =>
  COUNTRIES_WITH_DATA.includes(country) ? country : "ALL";

const ARTIST_ROWS: { id: string; change: RankChange; growth: number; boarded: number }[] = [
  { id: "sodam", change: { type: "up", amount: 2 }, growth: 2100, boarded: 320 },
  { id: "harin", change: { type: "new" }, growth: 1800, boarded: 410 },
  { id: "daon", change: { type: "same" }, growth: 1200, boarded: 150 },
  { id: "nuri", change: { type: "down", amount: 1 }, growth: 950, boarded: 280 },
  { id: "ara", change: { type: "up", amount: 3 }, growth: 720, boarded: 96 },
];

const METRIC: Record<ArtistRankingType, (row: (typeof ARTIST_ROWS)[number]) => string> = {
  followerGrowth: (row) => `팔로워 +${formatCount(row.growth)}`,
  mostBoarded: (row) => `탑승 ${formatCount(row.boarded)}개`,
  newcomer: (row) => `팔로워 +${formatCount(Math.round(row.growth / 3))}`,
};

const ORDER: Record<ArtistRankingType, string[]> = {
  followerGrowth: ["sodam", "harin", "daon", "nuri", "ara"],
  mostBoarded: ["harin", "sodam", "nuri", "daon", "ara"],
  newcomer: ["ara", "daon", "sodam", "harin", "nuri"],
};

export const getArtistRanking = async (
  type: ArtistRankingType,
  country: CountryCode,
): Promise<ArtistRankingResponse> => {
  await delay();

  const entries = ORDER[type].map((id, index) => {
    const row = ARTIST_ROWS.find((item) => item.id === id) ?? ARTIST_ROWS[0];

    return {
      rank: index + 1,
      change: type === "followerGrowth" ? row.change : ARTIST_ROWS[index].change,
      artist: ARTIST_BY_ID[id],
      metricLabel: METRIC[type](row),
    };
  });

  return {
    requestedCountry: country,
    appliedCountry: resolveCountry(country),
    periodLabel: "11월 1주차 · 매주 월요일 갱신",
    entries,
  };
};

const COPRODUCTIONS = [
  {
    id: "cp-dancheong-acrylic",
    title: "단청 문양 아크릴 키링",
    artistName: "소담",
    image: artwork.gatPortrait,
    currentQuantity: 18,
    goalQuantity: 20,
    dDay: 1,
    change: { type: "up", amount: 5 },
  },
  {
    id: "cp-minhwa-tiger-sticker",
    title: "민화 호랑이 스티커 세트",
    artistName: "하린",
    image: artwork.leopardMinhwa,
    currentQuantity: 27,
    goalQuantity: 30,
    dDay: 2,
    change: { type: "new" },
  },
  {
    id: "cp-moon-rabbit-postcard",
    title: "달토끼 엽서 세트",
    artistName: "다온",
    image: artwork.redLantern,
    currentQuantity: 14,
    goalQuantity: 20,
    dDay: 4,
    change: { type: "up", amount: 2 },
  },
  {
    id: "cp-palace-acrylic-stand",
    title: "궁궐 야경 아크릴 스탠드",
    artistName: "누리",
    image: artwork.moonJarMuseum,
    currentQuantity: 22,
    goalQuantity: 40,
    dDay: 6,
    change: { type: "same" },
  },
  {
    id: "cp-norigae-keyring",
    title: "노리개 매듭 키링",
    artistName: "아라",
    image: artwork.norigaeHanbok,
    currentQuantity: 9,
    goalQuantity: 20,
    dDay: 9,
    change: { type: "down", amount: 1 },
  },
  {
    id: "ship-talchum-badge",
    title: "탈춤 캐릭터 배지",
    artistName: "해솔",
    image: artwork.namsanNight,
    currentQuantity: 11,
    goalQuantity: 30,
    dDay: 12,
    change: { type: "up", amount: 8 },
  },
] satisfies Omit<CoproductionRankingResponse["entries"][number], "rank">[];

export const getCoproductionRanking = async (
  period: CoproductionRankingPeriod,
  country: CountryCode,
): Promise<CoproductionRankingResponse> => {
  await delay();

  const list = period === "realtime" ? COPRODUCTIONS : [...COPRODUCTIONS].reverse();

  return {
    requestedCountry: country,
    appliedCountry: resolveCountry(country),
    entries: list.map((item, index) => ({ ...item, rank: index + 1 })),
  };
};
