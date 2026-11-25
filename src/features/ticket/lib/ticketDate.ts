import { parseServerDate } from "@/shared/api/serverDate";

const DAY = 24 * 60 * 60 * 1000;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const pad = (value: number) => String(value).padStart(2, "0");

// "2026-11-06" 같은 날짜만 오는 값은 시간대 변환 없이 그대로 읽는다
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

const toParts = (value?: string | null) => {
  if (!value) return undefined;
  const dateOnly = DATE_ONLY.exec(value);
  if (dateOnly) {
    return { year: Number(dateOnly[1]), month: Number(dateOnly[2]), day: Number(dateOnly[3]) };
  }
  const date = parseServerDate(value);
  if (!date) return undefined;

  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
};

// 2026.11.06
export const toDotDate = (value?: string | null) => {
  const parts = toParts(value);
  return parts ? `${parts.year}.${pad(parts.month)}.${pad(parts.day)}` : undefined;
};

// 11.06
export const toMonthDay = (value?: string | null) => {
  const parts = toParts(value);
  return parts ? `${pad(parts.month)}.${pad(parts.day)}` : undefined;
};

// 오후 3시 · 오후 3시 5분
const toTimeLabel = (date: Date) => {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;

  return `${hours < 12 ? "오전" : "오후"} ${hour12}시${minutes ? ` ${minutes}분` : ""}`;
};

// 11월 22일(일) 오후 3시
export const toDeadlineLabel = (value?: string | null) => {
  const date = parseServerDate(value);
  if (!date) return undefined;

  return `${date.getMonth() + 1}월 ${date.getDate()}일(${WEEKDAYS[date.getDay()]}) ${toTimeLabel(date)}`;
};

// 2026.11.22 오후 3시 5분
export const toDateTimeLabel = (value?: string | null) => {
  const date = parseServerDate(value);
  if (!date) return undefined;

  return `${toDotDate(value)} ${toTimeLabel(date)}`;
};

// 마감까지 남은 시간: 2일 14시간 · 3시간 20분 · 12분
export const toRemainingLabel = (value?: string | null, now: Date = new Date()) => {
  const date = parseServerDate(value);
  if (!date) return undefined;

  const minutes = Math.max(0, Math.floor((date.getTime() - now.getTime()) / 60000));
  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor((minutes % (24 * 60)) / 60);
  if (days > 0) return hours > 0 ? `${days}일 ${hours}시간` : `${days}일`;
  if (hours > 0) return `${hours}시간 ${minutes % 60}분`;

  return `${minutes}분`;
};

export const toDaysLeft = (value?: string | null, now: Date = new Date()) => {
  const date = parseServerDate(value);
  if (!date) return undefined;

  return Math.max(0, Math.ceil((date.getTime() - now.getTime()) / DAY));
};
