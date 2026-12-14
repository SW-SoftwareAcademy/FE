import { parseServerDate } from "@/shared/api/serverDate";
import { type AppLanguage, tr } from "@/shared/i18n";
export const formatCount = (value: number) => {
  if (value >= 1000) {
    const rounded = Math.round(value / 100) / 10;
    return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}k`;
  }

  return String(value);
};

export const formatSignedCount = (value: number) =>
  `${value >= 0 ? "+" : "-"}${formatCount(Math.abs(value))}`;

// createdAt → "5일 전" (language 를 주면 그 언어로. 화면에서는 useRelativeTime 을 쓴다)
export const formatRelativeTime = (
  isoDate: string,
  now: Date = new Date(),
  language?: AppLanguage,
) => {
  const at = parseServerDate(isoDate);
  if (!at) return "";
  const lng = language ? { lng: language } : {};
  const diffMinutes = Math.max(0, Math.floor((now.getTime() - at.getTime()) / 60000));

  if (diffMinutes < 1) return tr("방금 전", lng);
  if (diffMinutes < 60) return tr("{{n}}분 전", { n: diffMinutes, ...lng });

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return tr("{{n}}시간 전", { n: diffHours, ...lng });

  return tr("{{n}}일 전", { n: Math.floor(diffHours / 24), ...lng });
};

export const isWithinHours = (isoDate: string, hours: number, now: Date = new Date()) =>
  now.getTime() - new Date(isoDate).getTime() < hours * 3600 * 1000;
