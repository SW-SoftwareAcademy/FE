import type { CommonCountry } from "@/shared/api/generated/model";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { type AppLanguage, tr, useLanguageStore } from "@/shared/i18n";

// 서버 GET /countries?lang= 가 준 나라 이름 (언어별)
const serverNames: Partial<Record<AppLanguage, Record<string, string>>> = {};

// 서버 목록을 받기 전·실패 시 쓰는 앱 사전 이름 (한국·대만처럼 배송국이 아닌 나라 포함)
const FALLBACK_LABEL: Record<string, string> = {
  JP: COUNTRY_LABEL.JP,
  US: COUNTRY_LABEL.US,
  PH: COUNTRY_LABEL.PH,
  KR: "한국",
  TW: "대만",
};

export const rememberCountryNames = (language: AppLanguage, countries?: CommonCountry[]) => {
  const names = { ...serverNames[language] };
  countries?.forEach(({ countryCode, name }) => {
    if (countryCode && name) names[countryCode] = name;
  });
  serverNames[language] = names;
};

// 나라 코드 → 지금 언어의 나라 이름 (서버 이름 → 앱 사전 → 코드 순). 나라마다 예외를 두지 않는다
export const countryName = (
  code?: string | null,
  language: AppLanguage = useLanguageStore.getState().language,
) => {
  if (!code) return "";
  const server = serverNames[language]?.[code];
  if (server) return server;
  const label = FALLBACK_LABEL[code];
  return label ? tr(label, { lng: language }) : code;
};
