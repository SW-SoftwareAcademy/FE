// 서버 시각은 시간대 없이 KST 로 온다 (예: "2026-10-03T14:27:44", 2026-11-25 공지)
// 기기 시간대와 상관없이 같은 순간으로 읽도록 +09:00 을 붙여 해석한다
const HAS_ZONE = /(Z|[+-]\d{2}:?\d{2})$/;
// 서버가 소수 초를 6자리까지 보낸다 (예: "2026-10-11T17:06:06.585713"). 엔진마다 해석이 달라 3자리로 자른다
const LONG_FRACTION = /(\.\d{3})\d+/;

export const parseServerDate = (value?: string | null) => {
  if (!value) return undefined;
  const trimmed = value.replace(LONG_FRACTION, "$1");
  const date = new Date(
    HAS_ZONE.test(trimmed) || trimmed.length <= 10 ? trimmed : `${trimmed}+09:00`,
  );

  return Number.isNaN(date.getTime()) ? undefined : date;
};
