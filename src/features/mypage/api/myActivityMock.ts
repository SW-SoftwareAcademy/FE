export type ProposalStatus = "pending" | "coproduction" | "survey" | "declined";
export type ResponseStatus = "open" | "coproduction" | "dropped";

export interface MyProposal {
  id: string;
  artistName: string;
  goodsLabel: string;
  title: string;
  sentAt: string;
  status: ProposalStatus;
  targetId?: string;
  reply?: string;
}

export interface MySurveyResponse {
  id: string;
  surveyId: string;
  artistName: string;
  kindLabel: string;
  title: string;
  respondedAt: string;
  status: ResponseStatus;
  quantity: number;
  targetId?: string;
}

export const MY_PROPOSALS: MyProposal[] = [
  {
    id: "proposal-rabbit-postcard",
    artistName: "소담",
    goodsLabel: "엽서",
    title: "한복 토끼 그림으로 엽서 세트를 만들어 주세요",
    sentAt: "11.02",
    status: "coproduction",
    targetId: "cp-hanbok-girl-postcard",
  },
  {
    id: "proposal-tiger-keyring",
    artistName: "하린",
    goodsLabel: "키링",
    title: "단청 호랑이 키링이 갖고 싶어요",
    sentAt: "11.08",
    status: "survey",
    targetId: "survey-tiger-keyring",
  },
  {
    id: "proposal-moon-rabbit-stand",
    artistName: "누리",
    goodsLabel: "아크릴 스탠드",
    title: "달토끼 아크릴 스탠드 부탁드려요",
    sentAt: "10.20",
    status: "declined",
    reply: "올해는 엽서 작업에 집중하고 있어요",
  },
];

export const MY_SURVEY_RESPONSES: MySurveyResponse[] = [
  {
    id: "response-tiger-keyring",
    surveyId: "survey-tiger-keyring",
    artistName: "하린",
    kindLabel: "수요조사",
    title: "단청 호랑이 키링",
    respondedAt: "11.09",
    status: "open",
    quantity: 2,
  },
  {
    id: "response-hanbok-postcard",
    surveyId: "survey-hanbok-postcard",
    artistName: "소담",
    kindLabel: "앵콜 수요조사",
    title: "한복 소녀 엽서 세트",
    respondedAt: "11.05",
    status: "coproduction",
    quantity: 1,
    targetId: "cp-hanbok-girl-postcard",
  },
  {
    id: "response-moon-rabbit-stand",
    surveyId: "survey-moon-rabbit-stand",
    artistName: "누리",
    kindLabel: "수요조사",
    title: "달토끼 아크릴 스탠드",
    respondedAt: "10.28",
    status: "dropped",
    quantity: 1,
  },
];
