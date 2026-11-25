import { ARTIST_BY_ID, artwork, goods } from "@/features/artist/api/artistMock";
import type { ArtistPost, ArtistProfileResponse, ArtistShip } from "@/features/artistProfile/types";
import { getArtistSurveys } from "@/features/survey/api/surveyApi";
import { delay } from "@/shared/lib/mock";

// 작가 모드 내 작가 페이지(useOwnerProfile)만 쓰는 목 프로필
// 팬이 보는 작가 프로필은 서버 API 를 쓴다 (useArtistDetailQuery 등)

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3600 * 1000).toISOString();

const POSTS: ArtistPost[] = [
  {
    id: "post-tiger-sketch",
    createdAt: hoursAgo(2),
    images: [artwork.leopardMinhwa, artwork.tigerMinhwa, artwork.magpieTiger],
    content:
      "호랑이 밑그림이에요. 단청 색은 키링이 작아도 또렷하게 보이도록 다섯 가지만 쓰려고 해요",
    likeCount: 128,
    commentCount: 12,
  },
  {
    id: "post-lantern",
    createdAt: hoursAgo(26),
    images: [artwork.redLantern],
    content: "청사초롱 색을 아크릴로 옮겨 보고 있어요",
    likeCount: 96,
    commentCount: 8,
  },
  {
    id: "post-doll",
    createdAt: hoursAgo(50),
    images: [artwork.hanbokDoll],
    content: "샘플 인형에 키링 고리를 달아 봤어요",
    likeCount: 74,
    commentCount: 5,
  },
  {
    id: "post-norigae",
    createdAt: hoursAgo(80),
    images: [artwork.norigaeHanbok, artwork.norigaeExhibit],
    content: "노리개 매듭 색 조합을 고르는 중이에요",
    likeCount: 63,
    commentCount: 4,
  },
  {
    id: "post-eaves",
    createdAt: hoursAgo(120),
    images: [artwork.palaceEaves],
    content: "경복궁 처마 단청을 보고 왔어요",
    likeCount: 141,
    commentCount: 15,
  },
  {
    id: "post-tiger-mascot",
    createdAt: hoursAgo(170),
    images: [require("@/assets/images/main/news/empty-tiger.webp")],
    content: "조각보 호랑이 친구를 그려 봤어요",
    likeCount: 210,
    commentCount: 22,
  },
];

const SHIPS: ArtistShip[] = [
  {
    id: "ship-moon-rabbit",
    status: "recruiting",
    title: "달토끼 아크릴 키링",
    image: artwork.tigerMinhwa,
    deadlineLabel: "마감 11월 12일 · D-3",
    price: 12000,
    goalQuantity: 30,
    currentQuantity: 27,
    countryLabel: "일본·미국",
    shipCount: 2,
    boardingNumber: 19,
  },
  {
    id: "ship-dancheong-postcard",
    status: "shipped",
    title: "단청 문양 엽서 세트",
    image: artwork.palaceEaves,
    deadlineLabel: "",
    price: 8000,
    goalQuantity: 20,
    currentQuantity: 20,
    countryLabel: "일본",
    shipCount: 1,
    departedLabel: "20개 · 2025.09 출항",
  },
  {
    id: "ship-dancheong-acrylic",
    status: "shipped",
    title: "단청 문양 아크릴 키링",
    image: goods.dancheongTigerKeyring,
    deadlineLabel: "",
    price: 11000,
    goalQuantity: 30,
    currentQuantity: 34,
    countryLabel: "일본·미국",
    shipCount: 2,
    departedLabel: "34개 · 2026.03 출항",
  },
];

export const getArtistProfile = async (artistId: string): Promise<ArtistProfileResponse> => {
  await delay();

  const baseId = artistId.split("-")[0];
  const artist = ARTIST_BY_ID[baseId] ?? ARTIST_BY_ID.harin;
  const isHarin = artist.id === "harin";

  return {
    artist,
    coverImage: artwork.moonJarMuseum,
    posts: POSTS,
    ships: isHarin ? SHIPS : SHIPS.filter((ship) => ship.status === "shipped"),
    surveys: getArtistSurveys(artist.id),
    reviewSummary: {
      totalCount: 14,
      scores: [
        { key: "goods", label: "굿즈", value: "만족해요", percent: 100 },
        { key: "schedule", label: "일정 준수", value: "잘 지켰어요", percent: 93 },
        { key: "communication", label: "소통", value: "친절했어요", percent: 100 },
      ],
    },
    reviews: [
      {
        id: "review-1",
        nickname: "까치발",
        boardedCount: 4,
        reviewCount: 3,
        scores: [
          { label: "굿즈", value: "만족해요" },
          { label: "일정 준수", value: "잘 지켰어요" },
          { label: "소통", value: "친절했어요" },
        ],
        content:
          "일본까지 생각보다 빨리 왔어요\n단청 색이 사진보다 더 선명하고\n아크릴도 두꺼워서 가방에 달아도 튼튼해요",
        goodsTitle: "단청 문양 아크릴 키링",
        goodsImage: artwork.hanbokDoll,
        createdAt: "2026.03.27",
        helpfulCount: 12,
      },
      {
        id: "review-2",
        nickname: "모란",
        boardedCount: 2,
        reviewCount: 2,
        scores: [
          { label: "굿즈", value: "만족해요" },
          { label: "일정 준수", value: "조금 늦었어요" },
          { label: "소통", value: "친절했어요" },
        ],
        content:
          "샘플 사진을 단계마다 올려 주셔서\n기다리는 동안 안심됐어요\n발송이 일주일 늦어졌지만 미리 알려 주셨어요",
        goodsTitle: "단청 문양 엽서 세트",
        goodsImage: artwork.hanbokDoll,
        createdAt: "2025.10.14",
        helpfulCount: 8,
      },
    ],
    about: {
      introduction: `궁궐 단청과 민화의 색을 요즘 굿즈로 옮기는 일러스트레이터예요.\n2019년부터 서울에서 작업하고 있어요.`,
      worldview: "달에 사는 토끼와 숲속 호랑이가 사계절\n동안 나루터를 오가는 이야기를 그려요.",
      keywords: [{ title: "달토끼", description: "한국 설화에서 달에 사는 토끼" }],
    },
    channels: {
      discord: { type: "discord", url: "https://discord.com", memberCount: 1240 },
      openChat: { type: "openChat", url: "https://open.kakao.com", memberCount: 312 },
    },
  };
};

export const getArtistPost = async (postId: string) => {
  await delay(300);

  return POSTS.find((post) => post.id === postId) ?? null;
};
