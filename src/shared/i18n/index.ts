// 앱 고정 문구 다국어 (ko · en · ja). 한국어 원문을 키로 쓰고, 번역이 없으면 한국어 그대로 보여 준다.
// 공동제작 · 알림 같은 서버 콘텐츠는 서버가 회원 저장 언어로 번역해 내려 준다.
import { createInstance } from "i18next";
import { useCallback } from "react";
import { initReactI18next } from "react-i18next";
import { create } from "zustand";
import artistEn from "@/shared/i18n/locales/en/artist.json";
import browseEn from "@/shared/i18n/locales/en/browse.json";
import commonEn from "@/shared/i18n/locales/en/common.json";
import myEn from "@/shared/i18n/locales/en/my.json";
import ticketEn from "@/shared/i18n/locales/en/ticket.json";
import artistJa from "@/shared/i18n/locales/ja/artist.json";
import browseJa from "@/shared/i18n/locales/ja/browse.json";
import commonJa from "@/shared/i18n/locales/ja/common.json";
import myJa from "@/shared/i18n/locales/ja/my.json";
import ticketJa from "@/shared/i18n/locales/ja/ticket.json";

// 화면 묶음별 사전 (common 공통 · browse 둘러보기 · ticket 뱃표·결제 · my 마이·설정·로그인 · artist 작가 모드)
export const NAMESPACES = ["common", "browse", "ticket", "my", "artist"] as const;
export type Namespace = (typeof NAMESPACES)[number];

export type AppLanguage = "ko" | "en" | "ja";

const resources = {
  en: { common: commonEn, browse: browseEn, ticket: ticketEn, my: myEn, artist: artistEn },
  ja: { common: commonJa, browse: browseJa, ticket: ticketJa, my: myJa, artist: artistJa },
};

// 회원 언어(ko · en · ja · fil) → 앱 문구 언어. 필리핀어 사전은 없어 영어로 보여 준다
export const toAppLanguage = (code?: string | null): AppLanguage | undefined => {
  const base = code?.toLowerCase().split(/[-_]/)[0];
  if (base === "ko" || base === "en" || base === "ja") return base;
  if (base === "fil" || base === "tl") return "en";
  return undefined;
};

// 앱 문구 언어: 로그인 회원의 저장 언어(국가 · 언어 · 통화 설정) → 기기 언어
export const pickLanguage = (input: {
  isLoggedIn: boolean;
  memberLanguage?: string | null;
  device: AppLanguage;
}): AppLanguage =>
  (input.isLoggedIn ? toAppLanguage(input.memberLanguage) : undefined) ?? input.device;

// 기기 언어 (네이티브 모듈 없이). 웹은 브라우저 언어, 앱은 Intl(기기 언어)
export const deviceLanguage = (): AppLanguage => {
  try {
    const browser = (globalThis as { navigator?: { language?: string } }).navigator?.language;
    return (
      toAppLanguage(browser) ??
      toAppLanguage(Intl.DateTimeFormat().resolvedOptions().locale) ??
      "ko"
    );
  } catch {
    return "ko";
  }
};

// 앱 전용 인스턴스 (react-i18next 와 연결)
const i18n = createInstance();
void i18n.use(initReactI18next).init({
  lng: "ko",
  resources,
  ns: [...NAMESPACES],
  defaultNS: "common",
  // 키가 한국어 문장이라 '.' ':' 를 구분자로 쓰지 않는다
  keySeparator: false,
  nsSeparator: false,
  fallbackLng: false,
  returnNull: false,
  interpolation: { escapeValue: false },
  initAsync: false,
});

// 지금 앱 문구 언어. 공통 Text 가 이 값을 구독해 언어가 바뀌면 다시 그린다
export const useLanguageStore = create<{ language: AppLanguage }>()(() => ({ language: "ko" }));

export const setAppLanguage = async (language: AppLanguage) => {
  await i18n.changeLanguage(language);
  useLanguageStore.setState({ language });
};

const HANGUL = /[가-힣]/;

// 한국어 원문을 지금 언어로 (모든 묶음에서 찾고, 없으면 원문 그대로). 한국어면 바로 돌려준다
export const translateText = (value: string, language = useLanguageStore.getState().language) =>
  language === "ko" || !HANGUL.test(value)
    ? value
    : (i18n.t(value, { ns: [...NAMESPACES], lng: language }) as string);

// 화면 안에서 쓰는 번역 함수 (언어가 바뀌면 다시 그린다). 숫자가 섞인 문장은 t("{{n}}개", { n })
export const useT = () => {
  const language = useLanguageStore((state) => state.language);
  return useCallback(
    (key: string, options?: Record<string, unknown>) =>
      options
        ? (i18n.t(key, { ns: [...NAMESPACES], lng: language, ...options }) as string)
        : translateText(key, language),
    [language],
  );
};

// 화면 밖(토스트 · 순수 함수)에서 쓰는 번역. 화면 안에서는 useTranslation 을 쓴다
export const tr = (key: string, options: Record<string, unknown> = {}) =>
  i18n.t(key, { ns: [...NAMESPACES], ...options }) as string;

export default i18n;
