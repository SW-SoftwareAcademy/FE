// 1:1 문의를 대화 모양(카카오톡처럼)으로 보여 주기 위한 변환. 실시간 채팅은 아니다
import type { SupportInquiryResponsesDetail, TranslationBlock } from "@/shared/api/generated/model";
import { parseServerDate } from "@/shared/api/serverDate";
import { tr } from "@/shared/i18n";
import { originalOf, translated } from "@/shared/lib/translation";

export type InquiryCategory = "SHIPPING" | "PAYMENT" | "SETTLEMENT";

export const INQUIRY_CATEGORY_LABEL: Record<InquiryCategory, string> = {
  SHIPPING: "배송",
  PAYMENT: "결제",
  SETTLEMENT: "정산",
};

// 서버 제한 (Swagger): 제목 100자 · 내용 2000자
export const INQUIRY_TITLE_MAX = 100;
export const INQUIRY_CONTENT_MAX = 2000;
const TITLE_PREVIEW = 30;

export type ChatEntry =
  | { type: "date"; key: string; label: string }
  | {
      type: "mine";
      key: string;
      category: string;
      // 작가 1:1 문의의 비밀글 (고객센터 문의는 늘 false)
      secret: boolean;
      text: string;
      time: string;
      waiting: boolean;
    }
  // original: 작가 답변이 기계 번역됐을 때만 있는 원문
  | { type: "answer"; key: string; name: string; text: string; original?: string; time: string };

const pad = (value: number) => String(value).padStart(2, "0");

// '오후 3:05'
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

// 제목은 따로 받지 않고 내용 첫 줄로 만든다
export const inquiryTitle = (content: string) => {
  const firstLine = content.trim().split("\n")[0].trim();
  const title =
    firstLine.length > TITLE_PREVIEW ? `${firstLine.slice(0, TITLE_PREVIEW)}…` : firstLine;
  return title.slice(0, INQUIRY_TITLE_MAX);
};

// 대화로 바꿀 수 있는 문의 상세 (고객센터 1:1 문의 · 작가 1:1 문의 공통 모양)
export interface ChatInquiryDetail {
  inquiryId?: number;
  category?: string;
  title?: string;
  content?: string;
  secret?: boolean;
  createdAt?: string;
  answer?: { content?: string; answeredBy?: string; answeredAt?: string };
  // 작가 1:1 문의만 온다 (작가 답변 번역 answerContent)
  translation?: TranslationBlock;
}

interface ChatEntryOptions<T> {
  // 답변 말풍선 위 이름
  answerName: (detail: T) => string;
  // 내 말풍선 위 [분류] 표시
  label: (detail: T) => string;
}

const SUPPORT_CHAT: ChatEntryOptions<SupportInquiryResponsesDetail> = {
  answerName: () => "조각보 고객센터",
  label: (detail) => INQUIRY_CATEGORY_LABEL[detail.category as InquiryCategory] ?? "",
};

// 오래된 문의부터 위에서 아래로: 날짜 구분선 → 내 문의 → 답변
export const toChatEntries = (details: SupportInquiryResponsesDetail[]): ChatEntry[] =>
  buildChatEntries(details, SUPPORT_CHAT);

export const buildChatEntries = <T extends ChatInquiryDetail>(
  details: T[],
  options: ChatEntryOptions<T>,
): ChatEntry[] => {
  const sorted = details
    .map((detail) => ({ detail, at: parseServerDate(detail.createdAt) }))
    .sort((a, b) => (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0));

  const entries: ChatEntry[] = [];
  let lastDay: string | undefined;
  for (const { detail, at } of sorted) {
    const id = String(detail.inquiryId ?? entries.length);
    if (at && dayKey(at) !== lastDay) {
      lastDay = dayKey(at);
      entries.push({ type: "date", key: `date-${lastDay}`, label: dateLabel(at) });
    }
    const answer = detail.answer?.content?.trim() ? detail.answer : undefined;
    entries.push({
      type: "mine",
      key: `mine-${id}`,
      category: options.label(detail),
      secret: detail.secret === true,
      text: detail.content ?? detail.title ?? "",
      time: chatTime(at),
      waiting: !answer,
    });
    if (answer) {
      entries.push({
        type: "answer",
        key: `answer-${id}`,
        name: options.answerName(detail),
        text: translated(detail.translation, "answerContent", answer.content) ?? "",
        original: originalOf(detail.translation, "answerContent", answer.content),
        time: chatTime(parseServerDate(answer.answeredAt)),
      });
    }
  }
  return entries;
};
