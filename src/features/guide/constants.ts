// 조각비책 입력 값 라벨 (Notion A15 · 2026-11-26)

export const CONTENT_GENRES = [
  "ORIGINAL_CHARACTER",
  "KPOP",
  "DRAMA_FILM",
  "WEBTOON_ANIMATION",
  "GAME",
  "TRADITIONAL",
  "K_LIFESTYLE",
  "OTHER",
] as const;
export type ContentGenre = (typeof CONTENT_GENRES)[number];

export const GENRE_LABEL: Record<ContentGenre, string> = {
  ORIGINAL_CHARACTER: "오리지널 캐릭터",
  KPOP: "K-POP",
  DRAMA_FILM: "드라마·영화",
  WEBTOON_ANIMATION: "웹툰·애니메이션",
  GAME: "게임",
  TRADITIONAL: "전통문화",
  K_LIFESTYLE: "K-라이프스타일",
  OTHER: "기타",
};

export const AGE_GROUPS = ["AGE_10S", "AGE_20S", "AGE_30S", "AGE_40S", "AGE_50S"] as const;
export type GuideAgeGroup = (typeof AGE_GROUPS)[number];

export const AGE_GROUP_LABEL: Record<GuideAgeGroup, string> = {
  AGE_10S: "10대",
  AGE_20S: "20대",
  AGE_30S: "30대",
  AGE_40S: "40대",
  AGE_50S: "50대",
};

export type TargetGender = "FEMALE" | "MALE";

export const GENDER_LABEL: Record<TargetGender, string> = { FEMALE: "여성", MALE: "남성" };

// 서버 제한 (Swagger): 작품명 100자 · 설명 500자 · 콘셉트 255자 · 장르 1~3개
export const WORK_TITLE_MAX = 100;
export const WORK_DESCRIPTION_MAX = 500;
export const CONCEPT_MAX = 255;
export const GENRE_MAX = 3;

// 분석 필수 입력 6개 (작품명 · 설명 · 굿즈 · 장르 · 콘셉트 · 나라)
export const REQUIRED_FIELD_COUNT = 6;
