import { tr } from "@/shared/i18n";
export const formatCount = (value: number) => {
  if (value >= 1000) {
    const rounded = Math.round(value / 100) / 10;
    return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}k`;
  }

  return String(value);
};

export const formatSignedCount = (value: number) =>
  `${value >= 0 ? "+" : "-"}${formatCount(Math.abs(value))}`;

export const formatRelativeTime = (isoDate: string, now: Date = new Date()) => {
  const diffMinutes = Math.floor((now.getTime() - new Date(isoDate).getTime()) / 60000);

  if (diffMinutes < 1) return tr("방금 전");
  if (diffMinutes < 60) return tr("{{n}}분 전", { n: diffMinutes });

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return tr("{{n}}시간 전", { n: diffHours });

  return tr("{{n}}일 전", { n: Math.floor(diffHours / 24) });
};

export const isWithinHours = (isoDate: string, hours: number, now: Date = new Date()) =>
  now.getTime() - new Date(isoDate).getTime() < hours * 3600 * 1000;
