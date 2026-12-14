import type { Href } from "expo-router";
import { parseServerDate } from "@/shared/api/serverDate";
import { tr } from "@/shared/i18n";

export type NotificationTargetType =
  | "PARTICIPATION"
  | "PROJECT"
  | "SURVEY"
  | "ARTIST"
  | "PROPOSAL"
  | "ARTIST_APPLICATION"
  | "SUPPORT_INQUIRY"
  | "SETTLEMENT"
  | "PAYOUT_ACCOUNT"
  | "PROJECT_INQUIRY";

export interface NotificationTarget {
  type: string;
  id: string;
}

export interface AppNotification {
  id: number;
  section: "today" | "earlier";
  category: string;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
  // 서버 알림 type (같은 대상이라도 type 으로 갈 화면이 갈린다: 작가 문의 ↔ 작가 답변)
  type?: string;
  target?: NotificationTarget;
}

// 서버 명세의 알림 항목 스키마가 뱃표 항목(Item)과 이름이 겹쳐 잘못 연결돼 있어
// Notion 명세(GET /api/v1/notifications) 응답 예시의 필드로 읽는다
interface ServerNotification {
  notificationId?: number;
  type?: string;
  title?: string;
  body?: string | null;
  isRead?: boolean;
  target?: { type?: string; id?: number | string } | null;
  createdAt?: string;
}

// 유형 라벨 문구는 앱이 만든다 (명세의 type 목록)
const TYPE_LABEL: Record<string, string> = {
  PAYMENT_REQUEST: "결제 요청",
  RECRUIT_RESULT: "모집 결과",
  ARTIST_UPDATE: "작가 제작 소식",
  PROPOSAL_RESULT: "제안 결과",
  NEW_PROJECT: "새 공동제작",
  ARTIST_APPLICATION_RESULT: "작가 신청 결과",
  ARTIST_CHANGE_RESULT: "작가 정보 변경 결과",
  SURVEY: "수요조사",
  SURVEY_CLOSING: "수요조사 마감",
  PROJECT_OPENED: "공동제작 열림",
  SURVEY_RESULT: "수요조사 결과",
  REPORT_RESULT: "신고 결과",
  SUPPORT_ANSWER: "고객센터 답변",
  REFUND_NOTICE: "환불 안내",
  SETTLEMENT_NOTICE: "정산 안내",
  ACCOUNT_NOTICE: "계정 안내",
  OPERATION_NOTICE: "운영 안내",
  // 제작 완료 = 출항 (대상은 내 뱃표)
  PROJECT_DEPARTED: "출항",
  // 팬이 작가에게 문의 (작가가 받음) · 작가가 답변 (팬이 받음), 대상은 작가 문의
  PROJECT_INQUIRY: "작가 문의",
  PROJECT_INQUIRY_ANSWER: "작가 답변",
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const timeLabel = (date: Date | undefined, now: Date) => {
  if (!date) return "";
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60000);
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return tr("{{n}}분 전", { n: minutes });
  if (isSameDay(date, now)) return tr("{{n}}시간 전", { n: Math.floor(minutes / 60) });

  return tr("{{month}}월 {{day}}일", { month: date.getMonth() + 1, day: date.getDate() });
};

const toTarget = (target: ServerNotification["target"]): NotificationTarget | undefined =>
  target?.type && target.id !== undefined && target.id !== null
    ? { type: target.type, id: String(target.id) }
    : undefined;

export const toAppNotification = (raw: unknown, now: Date = new Date()): AppNotification => {
  const item = (raw ?? {}) as ServerNotification;
  const createdAt = parseServerDate(item.createdAt);

  return {
    id: item.notificationId ?? 0,
    section: createdAt && isSameDay(createdAt, now) ? "today" : "earlier",
    category: (item.type && TYPE_LABEL[item.type]) ?? "알림",
    title: item.title ?? "",
    body: item.body ?? "",
    timeLabel: timeLabel(createdAt, now),
    read: item.isRead ?? false,
    type: item.type,
    target: toTarget(item.target),
  };
};

// 알림을 눌렀을 때 갈 화면 · 앱에 화면이 없는 대상(고객 문의 등)은 undefined
export const notificationHref = (
  target?: NotificationTarget,
  notificationType?: string,
): Href | undefined => {
  if (!target) return undefined;
  const { id } = target;

  switch (target.type as NotificationTargetType) {
    case "PARTICIPATION":
      return { pathname: "/tickets/[ticketId]", params: { ticketId: id } };
    // 작가 운영 안내(관리자 → 작가)는 내 공동제작·수요조사이므로 작가용 관리 화면으로
    case "PROJECT":
      return notificationType === "OPERATION_NOTICE"
        ? { pathname: "/artist/ship/[shipId]", params: { shipId: id } }
        : { pathname: "/coproductions/[coproductionId]", params: { coproductionId: id } };
    case "SURVEY":
      return notificationType === "OPERATION_NOTICE"
        ? { pathname: "/artist/survey/[surveyId]", params: { surveyId: id } }
        : { pathname: "/surveys/[surveyId]", params: { surveyId: id } };
    case "ARTIST":
      return { pathname: "/artists/[artistId]", params: { artistId: id } };
    case "PROPOSAL":
      return { pathname: "/my-activity", params: { tab: "proposals" } };
    case "ARTIST_APPLICATION":
      return "/artist-apply/result";
    case "SETTLEMENT":
      return { pathname: "/artist/settlement/[settlementId]", params: { settlementId: id } };
    case "PAYOUT_ACCOUNT":
      return "/artist/settlement/payout";
    // 작가 답변은 팬의 문의 대화로, 새 문의는 작가 앱 받은 문의 상세로
    case "PROJECT_INQUIRY":
      return notificationType === "PROJECT_INQUIRY_ANSWER"
        ? { pathname: "/inquiries/[inquiryId]", params: { inquiryId: id } }
        : { pathname: "/artist/inquiries/[inquiryId]", params: { inquiryId: id } };
    default:
      return undefined;
  }
};

// 푸시 data(targetType · targetId)로 갈 화면. 대상이 없거나 화면이 없으면 알림 목록
export const pushHref = (data: Record<string, unknown>): Href => {
  const type = typeof data.targetType === "string" ? data.targetType : undefined;
  const id =
    typeof data.targetId === "string" || typeof data.targetId === "number"
      ? String(data.targetId)
      : undefined;
  const notificationType = typeof data.type === "string" ? data.type : undefined;
  return (
    (type && id ? notificationHref({ type, id }, notificationType) : undefined) ?? "/notifications"
  );
};
