import { artwork, goods } from "@/features/artist/api/artistMock";
import type { Survey } from "@/features/survey/types";

const TIGER_BASE: Omit<Survey, "id" | "status"> = {
  artistId: "harin",
  artistName: "하린",
  title: "단청 호랑이 키링",
  description: "제안받은 단청 호랑이를 키링으로 만들어 보려고 해요. 원하는 수량을 알려 주세요",
  image: goods.dancheongTigerKeyring,
  cardImage: artwork.hanbokDoll,
  deadlineDate: "11월 20일",
  dDay: 11,
  baseRespondentCount: 42,
  baseQuantity: 68,
  tiers: [
    { minQuantity: 30, price: 12000 },
    { minQuantity: 50, price: 10500 },
    { minQuantity: 100, price: 9000 },
  ],
  countryResponses: [
    { label: "일본", quantity: 41, isMine: true },
    { label: "미국", quantity: 19, isMine: false },
    { label: "필리핀", quantity: 8, isMine: false },
  ],
  specs: [
    { label: "크기", value: "5×7cm · 투명 아크릴" },
    { label: "1인 최대", value: "5개" },
    { label: "도착 가능 나라", value: "일본 · 미국\n필리핀은 수요를 보고 정해요" },
  ],
  maxPerPerson: 5,
  myCountryLabel: "일본 · 현재 내 위치",
  proposerName: "나루터지기",
};

export const SURVEYS: Survey[] = [
  { ...TIGER_BASE, id: "survey-tiger-keyring", status: "open" },
  {
    ...TIGER_BASE,
    id: "survey-palace-sticker",
    status: "open",
    artistId: "nuri",
    artistName: "누리",
    title: "궁궐 야경 스티커",
    description: "궁궐 야경을 스티커 세트로 만들어 보려고 해요. 원하는 수량을 알려 주세요",
    image: goods.palaceNightSticker,
    cardImage: goods.palaceNightSticker,
    deadlineDate: "11월 15일",
    dDay: 6,
    baseRespondentCount: 12,
    baseQuantity: 20,
    countryResponses: [
      { label: "일본", quantity: 12, isMine: true },
      { label: "미국", quantity: 6, isMine: false },
      { label: "필리핀", quantity: 2, isMine: false },
    ],
    proposerName: undefined,
  },
  {
    ...TIGER_BASE,
    id: "survey-tiger-keyring-opened",
    status: "opened",
    baseRespondentCount: 43,
    baseQuantity: 72,
    openedGoal: 50,
  },
  {
    ...TIGER_BASE,
    id: "survey-tiger-keyring-cancelled",
    status: "cancelled",
    baseRespondentCount: 18,
    baseQuantity: 24,
    artistMessage:
      "이번엔 수량이 모자라 진행하지 않기로 했어요\n응답해 주셔서 고마워요 · 결제된 금액은 없어요",
  },
];
