import { artwork } from "@/features/artist/api/artistMock";
import type {
  ArtistNotification,
  PayoutAccounts,
  SettlementItem,
} from "@/features/artistAccount/types";

export const ARTIST_NOTIFICATION_LABEL: Record<ArtistNotification["kind"], string> = {
  firstBoarding: "첫 탑승",
  unpaid: "결제 누락",
  deadline: "마감 임박",
  paid: "결제 완료",
};

export const ARTIST_NOTIFICATIONS: ArtistNotification[] = [
  {
    id: "an-1",
    kind: "firstBoarding",
    title: "까치 엽서 세트에 첫 탑승자가 생겼어요",
    body: "까치발님이 2개로 탑승했어요",
    timeLabel: "10분 전",
    group: "today",
    shipId: "ship-magpie-postcard",
    unread: true,
  },
  {
    id: "an-2",
    kind: "unpaid",
    title: "6명이 아직 결제하지 않았어요",
    body: "달토끼 아크릴 키링 · 결제 마감까지 1일 14시간",
    timeLabel: "1시간 전",
    group: "today",
    shipId: "ship-moon-rabbit",
    unread: true,
  },
  {
    id: "an-3",
    kind: "deadline",
    title: "단청 책갈피 세트 모집이 3일 남았어요",
    body: "지금 목표 금액의 45%예요",
    timeLabel: "3시간 전",
    group: "today",
    shipId: "ship-dancheong-bookmark",
    unread: true,
  },
  {
    id: "an-4",
    kind: "paid",
    title: "호작도 스티커 세트 결제가 모두 끝났어요",
    body: "30명 결제 완료 · 출항했어요",
    timeLabel: "11월 10일",
    group: "week",
    shipId: "ship-hojakdo-sticker",
    unread: false,
  },
  {
    id: "an-5",
    kind: "paid",
    title: "민트님이 결제를 마쳤어요",
    body: "달토끼 아크릴 키링 · 14/20명 결제",
    timeLabel: "11월 9일",
    group: "week",
    shipId: "ship-moon-rabbit",
    unread: false,
  },
];

export const SETTLEMENTS: SettlementItem[] = [
  {
    id: "settle-hojakdo",
    title: "호작도 스티커 세트",
    image: artwork.tigerMinhwa,
    summary: "30개 · 11월 10일 출항",
    amount: 216000,
    state: "waiting",
    stateLabel: "정산 대기 · 발송 후",
    cardQuantity: 26,
    cardAmount: 208000,
    usdcQuantity: 4,
    usdcAmount: 32000,
  },
  {
    id: "settle-dano-fan",
    title: "단오 부채 세트",
    image: artwork.moonJar,
    summary: "40개 · 10월 28일 출항",
    amount: 414000,
    state: "done",
    stateLabel: "정산 완료 · 11월 7일",
    cardQuantity: 34,
    cardAmount: 391000,
    usdcQuantity: 6,
    usdcAmount: 69000,
    shippedLabel: "11월 4일 발송 완료",
    bankPaid: { date: "11월 7일", amount: 351900 },
    usdcPaid: { date: "10월 28일 출항 때", amount: "47.77 USDC" },
  },
  {
    id: "settle-magpie",
    title: "까치 엽서 세트",
    image: artwork.hanbokDoll,
    summary: "모집 중",
    state: "notYet",
    stateLabel: "출항 후 계산",
    cardQuantity: 0,
    cardAmount: 0,
    usdcQuantity: 0,
    usdcAmount: 0,
  },
];

export const SETTLEMENT_FEE_RATE = 0.1;

export const INITIAL_PAYOUT: PayoutAccounts = {
  bank: { name: "국민은행", last4: "2201", holder: "하린" },
  wallet: { address: "0x3f2a…91bd" },
};

export const MOCK_ALBUM = [
  artwork.leopardMinhwa,
  artwork.tigerMinhwa,
  artwork.hanbokDoll,
  artwork.palaceEaves,
  artwork.moonJar,
  artwork.gatPortrait,
  artwork.dancheongPattern,
  artwork.redLantern,
  artwork.norigaeHanbok,
  artwork.namsanNight,
  artwork.haechiStatue,
  artwork.talchumDance,
];
