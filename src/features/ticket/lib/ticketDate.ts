import { parseServerDate } from "@/shared/api/serverDate";
import { tr } from "@/shared/i18n";
import { daysUntil } from "@/shared/lib/deadline";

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

  const time = { h: hour12, m: minutes, mm: pad(minutes) };
  if (hours < 12) return minutes ? tr("오전 {{h}}시 {{m}}분", time) : tr("오전 {{h}}시", time);
  return minutes ? tr("오후 {{h}}시 {{m}}분", time) : tr("오후 {{h}}시", time);
};

// 11월 22일(일) 오후 3시
export const toDeadlineLabel = (value?: string | null) => {
  const date = parseServerDate(value);
  if (!date) return undefined;

  return tr("{{month}}월 {{day}}일({{weekday}}) {{time}}", {
    month: date.getMonth() + 1,
    day: date.getDate(),
    weekday: tr(WEEKDAYS[date.getDay()]),
    time: toTimeLabel(date),
  });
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
  if (days > 0) {
    return hours > 0 ? tr("{{days}}일 {{hours}}시간", { days, hours }) : tr("{{days}}일", { days });
  }
  if (hours > 0) return tr("{{hours}}시간 {{minutes}}분", { hours, minutes: minutes % 60 });

  return tr("{{minutes}}분", { minutes });
};

// 마감까지 남은 날 (공통 D-day 계산: KST 달력 날짜 차이, 지났으면 0)
export const toDaysLeft = (value?: string | null, now: Date = new Date()) => {
  const days = daysUntil(value, now);
  return days === undefined ? undefined : Math.max(0, days);
};
