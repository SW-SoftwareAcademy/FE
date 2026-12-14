// 작가가 받은 공동제작 문의 (팬 → 작가). 목록 · 상세를 화면 모양으로 바꾼다
import type {
  ProjectInquiryResponsesArtistDetail,
  ProjectInquiryResponsesArtistItem,
  ProjectInquiryResponsesArtistPageCounts,
} from "@/shared/api/generated/model";
import { parseServerDate } from "@/shared/api/serverDate";
import { tr } from "@/shared/i18n";
import { formatRelativeTime } from "@/shared/lib/format";
import { originalOf, translated } from "@/shared/lib/translation";

export type InquiryFilter = "all" | "waiting" | "answered";

export const INQUIRY_FILTERS: InquiryFilter[] = ["all", "waiting", "answered"];

export const INQUIRY_FILTER_LABEL: Record<InquiryFilter, string> = {
  all: "전체",
  waiting: "답변 대기",
  answered: "답변 완료",
};

// 서버 status 기본값이 WAITING 이라 전체는 ALL 로 명시한다 (팬 쪽 문의 목록과 같은 값)
export const INQUIRY_FILTER_STATUS: Record<InquiryFilter, string> = {
  all: "ALL",
  waiting: "WAITING",
  answered: "ANSWERED",
};

// 서버 제한 (Swagger): 답변 5000자
export const ANSWER_CONTENT_MAX = 5000;

// counts 키는 상태 코드 (관리자 문의 목록과 같은 모양). 소문자로 와도 읽는다
export const toInquiryCounts = (
  counts?: ProjectInquiryResponsesArtistPageCounts,
): Record<InquiryFilter, number> => {
  const pick = (key: string) => counts?.[key] ?? counts?.[key.toLowerCase()];
  const waiting = pick("WAITING") ?? 0;
  const answered = pick("ANSWERED") ?? 0;
  return { all: pick("ALL") ?? waiting + answered, waiting, answered };
};

export interface ReceivedInquiry {
  id: string;
  projectTitle: string;
  nickname: string;
  preview: string;
  timeLabel: string;
  answered: boolean;
  secret: boolean;
}

const firstLine = (text?: string) => text?.trim().split("\n")[0]?.trim() ?? "";

// 카드 본문은 질문 미리보기(preview, 번역은 fields.content). 없을 때만 제목으로 채우되
// 공동제작 이름과 같으면 두 번 보이지 않게 비운다
const inquiryPreview = (item: ProjectInquiryResponsesArtistItem, projectTitle: string) => {
  const preview = translated(item.translation, "content", item.preview)?.trim();
  if (preview) return preview;
  const title = firstLine(item.title);
  return title && title !== projectTitle && title !== item.projectTitle?.trim() ? title : "";
};

export const toReceivedInquiry = (item: ProjectInquiryResponsesArtistItem): ReceivedInquiry => {
  const at = parseServerDate(item.createdAt);
  // 작가 문의 목록의 translation.fields.title 은 공동제작 제목
  const projectTitle =
    translated(item.translation, "title", item.projectTitle ?? item.title)?.trim() ?? "";
  return {
    id: String(item.inquiryId ?? ""),
    projectTitle,
    nickname: item.memberNickname ?? "",
    preview: inquiryPreview(item, projectTitle),
    timeLabel: at ? formatRelativeTime(at.toISOString()) : "",
    answered: item.status === "ANSWERED",
    secret: Boolean(item.secret),
  };
};

const pad = (value: number) => String(value).padStart(2, "0");

// '오후 3:05' (1:1 문의 대화와 같은 표기)
export const chatTime = (date?: Date) => {
  if (!date) return "";
  const hours = date.getHours();
  const time = `${hours % 12 || 12}:${pad(date.getMinutes())}`;
  return hours < 12 ? tr("오전 {{time}}", { time }) : tr("오후 {{time}}", { time });
};

// '2026년 11월 30일'
const dateLabel = (date: Date) =>
  tr("{{year}}년 {{month}}월 {{day}}일", {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

export type InquiryChatEntry =
  | { type: "date"; key: string; label: string }
  | {
      type: "question";
      key: string;
      name: string;
      text: string;
      // 기계 번역됐을 때만 있는 원문 (원문 보기)
      original?: string;
      time: string;
      waiting: boolean;
    }
  | { type: "answer"; key: string; text: string; time: string };

// 상세 위 공동제작 제목 (목록과 같이 translation.fields.title)
export const inquiryProjectTitle = (detail: ProjectInquiryResponsesArtistDetail) =>
  translated(detail.translation, "title", detail.projectTitle) ?? "";

// 팬 질문(왼쪽) → 내 답변(오른쪽). 날짜가 바뀌면 구분선
export const toInquiryChat = (detail: ProjectInquiryResponsesArtistDetail): InquiryChatEntry[] => {
  const entries: InquiryChatEntry[] = [];
  let lastDay: string | undefined;
  const pushDate = (date?: Date) => {
    if (!date || dayKey(date) === lastDay) return;
    lastDay = dayKey(date);
    entries.push({ type: "date", key: `date-${lastDay}`, label: dateLabel(date) });
  };

  const askedAt = parseServerDate(detail.createdAt);
  const answer = detail.answer?.content?.trim() ? detail.answer : undefined;
  pushDate(askedAt);
  entries.push({
    type: "question",
    key: "question",
    name: detail.member?.nickname ?? "",
    text: translated(detail.translation, "content", detail.content) ?? detail.title ?? "",
    original: originalOf(detail.translation, "content", detail.content),
    time: chatTime(askedAt),
    waiting: !answer,
  });
  if (answer) {
    const answeredAt = parseServerDate(answer.answeredAt);
    pushDate(answeredAt);
    entries.push({
      type: "answer",
      key: "answer",
      text: answer.content ?? "",
      time: chatTime(answeredAt),
    });
  }
  return entries;
};
