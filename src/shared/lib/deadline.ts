import { tr } from "@/shared/i18n";
import { parseServerDate } from "@/shared/api/serverDate";

const KST_OFFSET = 9 * 3600 * 1000;
const DAY = 24 * 3600 * 1000;

// 서버 날짜·시각을 KST 달력 날짜 "YYYY-MM-DD" 로
const toKstDay = (value?: string | null) => {
  if (!value) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = parseServerDate(value);
  return date ? new Date(date.getTime() + KST_OFFSET).toISOString().slice(0, 10) : undefined;
};

// 마감까지 남은 날 (오늘 마감 0, 지나면 음수)
export const daysUntil = (value?: string | null, now: Date = new Date()) => {
  const day = toKstDay(value);
  if (!day) return undefined;

  const today = new Date(now.getTime() + KST_OFFSET).toISOString().slice(0, 10);
  return Math.round((Date.parse(day) - Date.parse(today)) / DAY);
};

// "11월 20일"
export const formatMonthDay = (value?: string | null) => {
  const day = toKstDay(value);
  if (!day) return "";

  const [, month, date] = day.split("-");
  return tr("{{month}}월 {{day}}일", { month: Number(month), day: Number(date) });
};

// "2026.11.24"
export const formatDotDate = (value?: string | null) => toKstDay(value)?.replace(/-/g, ".") ?? "";

// "2026.11"
export const formatDotMonth = (value?: string | null) => formatDotDate(value).slice(0, 7);

// 서버 시각을 화면 계산용 ISO 문자열로 (시간대 없는 KST 보정)
export const toIsoDate = (value?: string | null) => parseServerDate(value)?.toISOString() ?? "";
