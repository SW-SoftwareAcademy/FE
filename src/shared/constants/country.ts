export type CountryCode = "JP" | "US" | "PH" | "ALL";

export const COUNTRY_LABEL: Record<CountryCode, string> = {
  JP: "일본",
  US: "미국",
  PH: "필리핀",
  ALL: "전체 국가",
};

export const MY_COUNTRY: CountryCode = "JP";
