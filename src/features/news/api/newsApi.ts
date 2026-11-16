import { ARTIST_BY_ID, artwork, goods } from "@/features/artist/api/artistMock";
import type { NewsFeedResponse } from "@/features/news/types";
import { delay } from "@/shared/lib/mock";

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3600 * 1000).toISOString();

export const getNewsFeed = async (followingIds: string[]): Promise<NewsFeedResponse> => {
  await delay();

  if (followingIds.length === 0) {
    return { stories: [], openItems: [], openItemTotalCount: 0, posts: [] };
  }

  const { harin, nuri, daon, sodam, haesol, ara } = ARTIST_BY_ID;

  return {
    stories: [
      { artistId: harin.id, name: harin.name, avatar: harin.avatar, badge: "post" },
      { artistId: nuri.id, name: nuri.name, avatar: nuri.avatar, badge: "post" },
      { artistId: daon.id, name: daon.name, avatar: daon.avatar, badge: "coproduction" },
      { artistId: sodam.id, name: sodam.name, avatar: sodam.avatar, badge: null },
      { artistId: haesol.id, name: haesol.name, avatar: haesol.avatar, badge: null },
      { artistId: ara.id, name: ara.name, avatar: ara.avatar, badge: null },
    ],
    openItems: [
      {
        id: "survey-tiger-keyring",
        kind: "survey",
        dDay: 11,
        title: "단청 호랑이 키링",
        artistName: harin.name,
        image: goods.dancheongTigerKeyring,
        respondentCount: 43,
        requestedQuantity: 70,
      },
      {
        id: "ship-moon-rabbit",
        kind: "recruiting",
        dDay: 3,
        title: "달토끼 아크릴 키링",
        artistName: harin.name,
        image: goods.moonRabbitKeyring,
        currentQuantity: 27,
        goalQuantity: 30,
        boardingNumber: 19,
      },
      {
        id: "survey-palace-sticker",
        kind: "survey",
        dDay: 6,
        title: "궁궐 야경 스티커",
        artistName: nuri.name,
        image: goods.palaceNightSticker,
        respondentCount: 12,
        requestedQuantity: 20,
      },
    ],
    openItemTotalCount: 4,
    posts: [
      {
        id: "post-1",
        artistId: harin.id,
        artistName: harin.name,
        artistAvatar: harin.avatar,
        createdAt: hoursAgo(2),
        content:
          "단청 호랑이 키링 수요조사를 열었어요. 원하는 수량을 알려 주시면 단가를 정할 때 참고할게요",
        images: [goods.dancheongTigerKeyring],
        imageFit: "contain",
        linked: {
          kind: "survey",
          targetId: "survey-tiger-keyring",
          label: "수요조사 · D-11",
          title: "단청 호랑이 키링",
          image: goods.dancheongTigerKeyring,
          actionLabel: "응답하기",
        },
        likeCount: 128,
        commentCount: 12,
      },
      {
        id: "post-2",
        artistId: daon.id,
        artistName: daon.name,
        artistAvatar: daon.avatar,
        createdAt: hoursAgo(4),
        content: "탈춤 캐릭터 배지 배를 띄웠어요. 30개가 모이면 출항해요",
        images: [],
        linked: {
          kind: "recruiting",
          targetId: "ship-talchum-badge",
          label: "공동제작 모집 · D-12",
          title: "탈춤 캐릭터 배지",
          image: artwork.leopardMinhwa,
          actionLabel: "탑승하기",
        },
        likeCount: 128,
        commentCount: 12,
      },
      {
        id: "post-3",
        artistId: nuri.id,
        artistName: nuri.name,
        artistAvatar: nuri.avatar,
        createdAt: hoursAgo(5),
        content: "달토끼 엽서 샘플이 나왔어요. 금박 부분만 조금 더 다듬어서 다음 주에 확정할게요",
        images: [artwork.leopardMinhwa, artwork.hanbokDoll],
        likeCount: 128,
        commentCount: 12,
      },
      {
        id: "post-4",
        artistId: sodam.id,
        artistName: sodam.name,
        artistAvatar: sodam.avatar,
        createdAt: hoursAgo(72),
        content:
          "다음 배는 한복 동물 시리즈로 준비 중이에요. 어떤 동물이 좋을지 댓글로 알려 주세요",
        images: [],
        likeCount: 128,
        commentCount: 12,
      },
    ],
  };
};
