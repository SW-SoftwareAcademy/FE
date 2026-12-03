import type {
  MyProposal,
  MySurveyResponse,
  ProposalStatus,
  ResponseStatus,
} from "@/features/mypage/types";
import type {
  ProposalResponsesMyProposal as ServerProposal,
  SurveyResponseHistory,
} from "@/shared/api/generated/model";
import { parseServerDate } from "@/shared/api/serverDate";
import { translated } from "@/shared/lib/translation";

const GOODS_LABEL: Record<string, string> = {
  KEYRING: "키링",
  STICKER: "스티커",
  POSTCARD: "엽서",
  ACRYLIC_STAND: "아크릴 스탠드",
  OTHER: "기타",
};

const PROPOSAL_STATUS: Record<string, ProposalStatus> = {
  SENT: "pending",
  OPENED_AS_SURVEY: "survey",
  OPENED_AS_PROJECT: "coproduction",
  DECLINED: "declined",
};

const RESPONSE_STATUS: Record<string, ResponseStatus> = {
  OPEN: "open",
  OPENED_AS_PROJECT: "coproduction",
  CANCELLED: "dropped",
};

const KIND_LABEL: Record<string, string> = {
  NORMAL: "수요조사",
  ENCORE: "앵콜 수요조사",
};

// "11.02" 형식
const monthDay = (value?: string) => {
  const date = parseServerDate(value);
  if (!date) return "";
  return `${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
};

const idOf = (value?: number) => (value === undefined ? undefined : String(value));

export const toMyProposal = (item: ServerProposal): MyProposal => {
  const status = PROPOSAL_STATUS[item.status ?? "SENT"] ?? "pending";

  return {
    id: String(item.proposalId ?? ""),
    artistName: item.artist?.name ?? "",
    goodsLabel: GOODS_LABEL[item.goodsType ?? "OTHER"] ?? "기타",
    // 목록 제목 자리라 번역문만 보여 준다
    title: translated(item.translation, "message", item.message) ?? "",
    sentAt: monthDay(item.createdAt),
    status,
    targetId: status === "survey" ? idOf(item.surveyId) : idOf(item.projectId),
    reply: item.artistReply,
  };
};

export const toMySurveyResponse = (item: SurveyResponseHistory): MySurveyResponse => ({
  id: String(item.surveyId ?? ""),
  surveyId: String(item.surveyId ?? ""),
  artistName: item.artistName ?? "",
  kindLabel: KIND_LABEL[item.surveyType ?? "NORMAL"] ?? "수요조사",
  title: translated(item.translation, "title", item.title) ?? "",
  respondedAt: monthDay(item.respondedAt),
  status: RESPONSE_STATUS[item.status ?? "OPEN"] ?? "open",
  closed: item.closed ?? false,
  quantity: item.quantity ?? 0,
  targetId: idOf(item.projectId),
});
