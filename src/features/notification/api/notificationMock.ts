import type { Href } from "expo-router";

export interface AppNotification {
  id: string;
  section: "today" | "week";
  category: string;
  title: string;
  body: string;
  timeLabel: string;
  href: Href;
}

const ticket = (ticketId: string): Href => ({
  pathname: "/tickets/[ticketId]",
  params: { ticketId },
});
const survey = (surveyId: string): Href => ({
  pathname: "/surveys/[surveyId]",
  params: { surveyId },
});

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: "noti-pay-dancheong",
    section: "today",
    category: "결제 시작",
    title: "단청 문양 아크릴 키링 결제가 시작됐어요",
    body: "1일 14시간 안에 결제해 주세요",
    timeLabel: "10분 전",
    href: ticket("cp-dancheong-acrylic"),
  },
  {
    id: "noti-survey-tiger",
    section: "today",
    category: "수요조사",
    title: "하린 작가가 수요조사를 열었어요",
    body: "단청 호랑이 키링 · 결제가 아니에요",
    timeLabel: "30분 전",
    href: survey("survey-tiger-keyring"),
  },
  {
    id: "noti-post-harin",
    section: "today",
    category: "새 게시물",
    title: "팔로우한 하린 작가가 새 게시물을 올렸어요",
    body: "작업 과정 사진 3장",
    timeLabel: "1시간 전",
    href: { pathname: "/artists/[artistId]", params: { artistId: "harin" } },
  },
  {
    id: "noti-launch-minhwa",
    section: "today",
    category: "모집 결과",
    title: "민화 호랑이 스티커 세트가 출항했어요",
    body: "작가가 곧 제작을 시작해요",
    timeLabel: "2시간 전",
    href: ticket("cp-minhwa-tiger-sticker"),
  },
  {
    id: "noti-survey-closing",
    section: "today",
    category: "수요조사 마감",
    title: "단청 호랑이 키링 수요조사가 내일 마감돼요",
    body: "내 응답 2개 · 마감 전까지 바꿀 수 있어요",
    timeLabel: "3시간 전",
    href: survey("survey-tiger-keyring"),
  },
  {
    id: "noti-sample-harin",
    section: "today",
    category: "작가 제작 소식",
    title: "하린 작가가 샘플 사진을 올렸어요",
    body: "단청 문양 아크릴 키링",
    timeLabel: "5시간 전",
    href: ticket("cp-dancheong-acrylic"),
  },
  {
    id: "noti-opened-hanbok",
    section: "week",
    category: "공동제작 열림",
    title: "응답한 한복 소녀 엽서 세트가 열렸어요",
    body: "응답한 분께 먼저 알려 드려요",
    timeLabel: "11월 6일",
    href: {
      pathname: "/coproductions/[coproductionId]",
      params: { coproductionId: "cp-hanbok-girl-postcard" },
    },
  },
  {
    id: "noti-new-ship-sodam",
    section: "week",
    category: "새 나룻배",
    title: "팔로우한 소담 작가가 나룻배를 띄웠어요",
    body: "한복 소녀 엽서 세트",
    timeLabel: "11월 5일",
    href: { pathname: "/artists/[artistId]", params: { artistId: "sodam" } },
  },
  {
    id: "noti-proposal-result",
    section: "week",
    category: "제안 결과",
    title: "내 키링 제안이 수요조사로 열렸어요",
    body: "단청 호랑이 키링 · 하린 작가",
    timeLabel: "11월 4일",
    href: { pathname: "/my-activity", params: { tab: "proposals" } },
  },
  {
    id: "noti-survey-dropped",
    section: "week",
    category: "수요조사 결과",
    title: "달토끼 아크릴 스탠드는 진행하지 않아요",
    body: "누리 작가 · 결제된 금액은 없어요",
    timeLabel: "11월 3일",
    href: { pathname: "/my-activity", params: { tab: "responses" } },
  },
];

export const INITIAL_UNREAD_IDS = NOTIFICATIONS.filter(({ section }) => section === "today").map(
  ({ id }) => id,
);
