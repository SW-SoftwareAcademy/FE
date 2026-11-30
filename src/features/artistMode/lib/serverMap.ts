import type { GoodsType } from "@/features/artist/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import { parseServerDate } from "@/shared/api/serverDate";
import { tr } from "@/shared/i18n";

// 작가 모드 화면이 공통으로 쓰는 서버 값 ↔ 화면 값 변환

export type ServerGoodsType = "KEYRING" | "STICKER" | "POSTCARD" | "ACRYLIC_STAND" | "OTHER";

const GOODS_FROM_SERVER: Record<ServerGoodsType, GoodsType> = {
  KEYRING: "keyring",
  STICKER: "sticker",
  POSTCARD: "postcard",
  ACRYLIC_STAND: "acrylicStand",
  OTHER: "etc",
};

export const GOODS_TO_SERVER: Record<GoodsType, ServerGoodsType> = {
  keyring: "KEYRING",
  sticker: "STICKER",
  postcard: "POSTCARD",
  acrylicStand: "ACRYLIC_STAND",
  etc: "OTHER",
};

export const toGoodsType = (value?: string | null): GoodsType =>
  GOODS_FROM_SERVER[value as ServerGoodsType] ?? "etc";

// 서버가 굿즈 종류를 주지 않으면 undefined (기타로 바꾸지 않는다)
export const toKnownGoodsType = (value?: string | null): GoodsType | undefined =>
  GOODS_FROM_SERVER[value as ServerGoodsType];

const ARRIVAL_COUNTRIES: ArrivalCountry[] = ["JP", "US", "PH"];

export const toArrivalCountry = (value?: string | null): ArrivalCountry | undefined =>
  ARRIVAL_COUNTRIES.find((code) => code === value);

// "1일 14시간" / "3시간 20분" / "마감됨"
export const remainingLabel = (value?: string | null, now = Date.now()) => {
  const date = parseServerDate(value);
  if (!date) return "";
  const minutes = Math.floor((date.getTime() - now) / (60 * 1000));
  if (minutes <= 0) return tr("마감됨");
  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor((minutes % (24 * 60)) / 60);
  if (days > 0) return tr("{{days}}일 {{hours}}시간", { days, hours });
  return hours > 0
    ? tr("{{hours}}시간 {{minutes}}분", { hours, minutes: minutes % 60 })
    : tr("{{n}}분", { n: minutes });
};

// 서버 시각까지 남은 시간 (올림, 지났으면 0)
export const hoursUntil = (value?: string | null, now = Date.now()) => {
  const date = parseServerDate(value);
  if (!date) return 0;
  return Math.max(0, Math.ceil((date.getTime() - now) / (60 * 60 * 1000)));
};

// "2026-11-03" (KST 기준 날짜 키)
export const dateKeyOf = (value?: string | null) => {
  const date = parseServerDate(value);
  if (!date) return "";
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
};

// "11월 3일" (KST 기준)
export const monthDayLabel = (value?: string | null) => {
  const [, month, day] = dateKeyOf(value).split("-");
  return month ? tr("{{month}}월 {{day}}일", { month: Number(month), day: Number(day) }) : "";
};
