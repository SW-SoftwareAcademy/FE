import type { GuidePlan } from "@/features/shipRegister/types";

export const GUIDE_PLANS: GuidePlan[] = [
  {
    id: "plan-moon-rabbit-keyring",
    artworkTitle: "달토끼",
    goodsType: "keyring",
    analyzedAt: "11월 9일",
    countries: ["JP", "US"],
    recommendation: "추천 일본 먼저",
    title: "달토끼 아크릴 키링",
    price: 12000,
    targetAmount: 360000,
    breakEven: 22,
    kStory:
      "달토끼는 보름달 속에서 떡방아를 찧는 토끼 이야기에서 왔어요. 풍요와 장수를 바라는 마음이 담겨 있어요",
    intro: {
      ko: "보름달에서 떡방아를 찧는 토끼, 한국 옛이야기에서 온 아크릴 키링이에요",
      ja: "月でお餅をつくうさぎ。韓国の昔話から生まれたアクリルキーホルダーです",
      en: "A rabbit pounding rice cakes on the moon, from a Korean folktale, as an acrylic keyring",
    },
  },
  {
    id: "plan-magpie-postcard",
    artworkTitle: "까치",
    goodsType: "postcard",
    analyzedAt: "11월 2일",
    countries: ["JP"],
    recommendation: "추천 일본",
    title: "까치 엽서 세트",
    price: 6000,
    targetAmount: 180000,
    breakEven: 25,
    kStory: "까치는 반가운 소식을 물어다 주는 새예요. 아침에 까치가 울면 손님이 온다고 했어요",
    intro: {
      ko: "반가운 소식을 전하는 까치를 담은 엽서 세트예요",
      ja: "うれしい知らせを運ぶカササギのポストカードセットです",
      en: "A postcard set of the magpie, the bird that brings good news",
    },
  },
  {
    id: "plan-hojakdo-sticker",
    artworkTitle: "호작도",
    goodsType: "sticker",
    analyzedAt: "10월 21일",
    countries: ["US", "PH"],
    recommendation: "추천 미국 먼저",
    title: "호작도 스티커 세트",
    price: 5000,
    targetAmount: 200000,
    breakEven: 30,
    kStory:
      "호작도는 호랑이와 까치를 함께 그린 민화예요. 나쁜 기운을 막고 좋은 소식을 부른다고 믿었어요",
    intro: {
      ko: "호랑이와 까치가 함께 있는 민화 호작도 스티커 세트예요",
      ja: "トラとカササギを描いた民画「虎鵲図」のステッカーセットです",
      en: "A sticker set of Hojakdo, a Korean folk painting of a tiger and a magpie",
    },
  },
];

export const INITIALLY_REGISTERED_PLAN_IDS = ["plan-moon-rabbit-keyring", "plan-hojakdo-sticker"];
