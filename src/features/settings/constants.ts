import type { CurrencyCode, LanguageCode } from "@/features/settings/store/settingsStore";

export const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "fil", label: "Filipino" },
];

export const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: "KRW", label: "KRW (₩)" },
  { code: "USD", label: "USD ($)" },
  { code: "JPY", label: "JPY (¥)" },
];

export const LANGUAGE_LABEL = Object.fromEntries(
  LANGUAGES.map(({ code, label }) => [code, label]),
) as Record<LanguageCode, string>;
