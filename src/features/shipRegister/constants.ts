import type { ArrivalCountry, IntroLang } from "@/features/shipRegister/types";

export const SHIP_PHOTO_MAX = 10;

export const ARRIVAL_COUNTRIES: ArrivalCountry[] = ["JP", "US", "PH"];

export const SHIPPING_FEE_RANGE: Record<ArrivalCountry, string> = {
  JP: "개당 ₩3,000~1,500",
  US: "개당 ₩6,000~3,500",
  PH: "개당 ₩4,500~2,500",
};

export const INTRO_LANG_LABEL: Record<IntroLang, string> = {
  ko: "한국어",
  ja: "日本語",
  en: "English",
};

export const GUIDE_LOADING_MS = 1000;

export const INITIALLY_REGISTERED_PLAN_IDS = ["plan-moon-rabbit-keyring", "plan-hojakdo-sticker"];
