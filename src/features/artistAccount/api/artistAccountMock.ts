import type { ArtistNotification } from "@/features/artistAccount/types";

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
