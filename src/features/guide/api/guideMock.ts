import { artwork } from "@/features/artist/api/artistMock";
import { buildGuideResult } from "@/features/guide/lib/guideResult";
import type { GuideInput, GuideRecord } from "@/features/guide/types";

const moonRabbit: GuideInput = {
  artworkTitle: "달토끼",
  description: "한국 설화 속 달토끼를 모티브로 한 캐릭터. 보름달 아래 떡방아를 찧어요",
  goodsType: "keyring",
  concept: "귀엽고 전통적인 분위기",
  countries: ["JP", "US"],
  cost: "5000",
  price: "12000",
  minQuantity: "30",
};

const magpie: GuideInput = {
  artworkTitle: "까치",
  description: "반가운 소식을 물어다 주는 까치를 민화 느낌으로 그렸어요",
  goodsType: "postcard",
  concept: "따뜻하고 소박한 분위기",
  countries: ["JP"],
  cost: "1500",
  price: "6000",
  minQuantity: "40",
};

const hojakdo: GuideInput = {
  artworkTitle: "호작도",
  description: "호랑이와 까치를 함께 그린 민화예요. 나쁜 기운을 막고 좋은 소식을 부른다고 믿었어요",
  goodsType: "sticker",
  concept: "익살스럽고 힘찬 분위기",
  countries: ["US", "PH"],
  cost: "1200",
  price: "5000",
  minQuantity: "40",
};

const withResult = (input: GuideInput, analyzedAt: string, overrides = {}) => ({
  ...buildGuideResult(input, analyzedAt),
  ...overrides,
});

export const INITIAL_GUIDE_RECORDS: GuideRecord[] = [
  {
    id: "plan-haetae-stand",
    status: "draft",
    updatedAt: "11월 12일",
    image: artwork.palaceEaves,
    input: {
      artworkTitle: "해태",
      description: "궁궐을 지키는 해태를 동글동글한 캐릭터로 그렸어요",
      goodsType: "acrylicStand",
      concept: "",
      countries: ["JP"],
      cost: "",
      price: "",
      minQuantity: "",
    },
  },
  {
    id: "plan-moon-rabbit-keyring",
    status: "done",
    updatedAt: "11월 9일",
    image: artwork.leopardMinhwa,
    input: moonRabbit,
    result: withResult(moonRabbit, "11월 9일", {
      recommendReason:
        "토끼 설화에 익숙하고 캐릭터 키링 구매 경험이 많은 나라예요. 미국은 소개 문구에 설화 설명을 더하면 좋아요",
      analysis:
        "달토끼라는 이야기가 분명해서 캐릭터 굿즈로 강점이 있어요. 키링은 앞뒤 디자인이 같으면 밋밋하니 뒷면에 설화 한 줄을 넣는 걸 권해요",
      concept:
        "일본: 파스텔 톤과 금박 포인트가 잘 맞아요 · 미국: 보름달 배경을 넣어 이야기를 한눈에 보여주세요",
      copy: {
        ko: "보름달에서 떡방아를 찧는 토끼, 한국 옛이야기에서 온 아크릴 키링이에요",
        ja: "月でお餅をつくうさぎ。韓国の昔話から生まれたアクリルキーホルダーです",
        en: "A rabbit pounding rice cakes on the moon, from a Korean folktale, as an acrylic keyring",
      },
      kStory:
        "달토끼는 보름달 속에서 떡방아를 찧는 토끼 이야기에서 왔어요. 풍요와 장수를 바라는 마음이 담겨 있어요",
    }),
  },
  {
    id: "plan-magpie-postcard",
    status: "done",
    updatedAt: "11월 2일",
    image: artwork.hanbokDoll,
    input: magpie,
    result: withResult(magpie, "11월 2일"),
  },
  {
    id: "plan-hojakdo-sticker",
    status: "done",
    updatedAt: "10월 21일",
    image: artwork.tigerMinhwa,
    input: hojakdo,
    result: withResult(hojakdo, "10월 21일"),
  },
];
