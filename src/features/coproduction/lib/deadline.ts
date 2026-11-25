import { parseServerDate } from "@/shared/api/serverDate";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// 날짜만 오는 마감("2026-12-02")은 그날 23:59:59 KST 까지로 본다
const toDeadline = (value?: string | null) =>
  value && value.length <= 10 ? parseServerDate(`${value}T23:59:59`) : parseServerDate(value);

// 마감까지 남은 날 (D-day, 지났으면 0)
export const daysLeftUntil = (value?: string | null, now: Date = new Date()) => {
  const deadline = toDeadline(value);
  if (!deadline) return 0;

  return Math.max(0, Math.ceil((deadline.getTime() - now.getTime()) / DAY));
};

// "2일 14시간" · "5시간" · "" (지났으면 빈 값)
export const remainingLabel = (value?: string | null, now: Date = new Date()) => {
  const deadline = toDeadline(value);
  if (!deadline) return "";

  const diff = deadline.getTime() - now.getTime();
  if (diff <= 0) return "";

  const days = Math.floor(diff / DAY);
  const hours = Math.floor((diff % DAY) / HOUR);
  if (days === 0) return `${Math.max(1, hours)}시간`;

  return hours > 0 ? `${days}일 ${hours}시간` : `${days}일`;
};

const kstParts = (value?: string | null) => {
  const date = parseServerDate(value);
  if (!date) return undefined;
  // 기기 시간대와 상관없이 KST 날짜로 읽는다
  const kst = new Date(date.getTime() + 9 * HOUR);

  return { year: kst.getUTCFullYear(), month: kst.getUTCMonth() + 1, day: kst.getUTCDate() };
};

const pad = (value: number) => String(value).padStart(2, "0");

// "1월"
export const formatMonth = (value?: string | null) => {
  const parts = kstParts(value);
  return parts ? `${parts.month}월` : "";
};

// "11월 22일"
export const formatMonthDay = (value?: string | null) => {
  const parts = kstParts(value);
  return parts ? `${parts.month}월 ${parts.day}일` : "";
};

// "2027년 1월 21일"
export const formatFullDate = (value?: string | null) => {
  const parts = kstParts(value);
  return parts ? `${parts.year}년 ${parts.month}월 ${parts.day}일` : "";
};

// "2026.11.16"
export const formatDotDate = (value?: string | null) => {
  const parts = kstParts(value);
  return parts ? `${parts.year}.${pad(parts.month)}.${pad(parts.day)}` : "";
};

// "11.22"
export const formatShortDotDate = (value?: string | null) => {
  const parts = kstParts(value);
  return parts ? `${pad(parts.month)}.${pad(parts.day)}` : "";
};
