export type CountryCode = "JP" | "US" | "PH" | "ALL";

export const COUNTRY_LABEL: Record<CountryCode, string> = {
  JP: "일본",
  US: "미국",
  PH: "필리핀",
  ALL: "전체 국가",
};

// 회원 나라 (랭킹 필터의 '전체 국가'는 제외)
export type MemberCountry = Exclude<CountryCode, "ALL">;

// 비로그인·회원 나라를 모를 때 쓰는 기본 나라. 화면에서는 useMyCountry() 로 회원 나라를 쓴다
export const MY_COUNTRY: MemberCountry = "JP";

// 서버 나라 코드 → 앱이 아는 나라 (모르는 값이면 기본 나라)
export const toCountryCode = (code?: string | null): MemberCountry =>
  code && code !== "ALL" && code in COUNTRY_LABEL ? (code as MemberCountry) : MY_COUNTRY;
