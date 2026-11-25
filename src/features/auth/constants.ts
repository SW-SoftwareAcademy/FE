import type { SignUpRequestAgeGroup } from "@/shared/api/generated/model";

export const AGE_GROUPS = ["14~19세", "20대", "30대", "40대", "50대 이상"] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number];

// 화면 연령대 → 가입 요청 ageGroup
export const AGE_GROUP_CODE: Record<AgeGroup, SignUpRequestAgeGroup> = {
  "14~19세": "AGE_14_19",
  "20대": "TWENTIES",
  "30대": "THIRTIES",
  "40대": "FORTIES",
  "50대 이상": "FIFTY_PLUS",
};

// 국가 목록을 불러오기 전·실패했을 때 보여줄 가입 국가
export const SIGNUP_COUNTRIES = ["JP", "US", "PH"] as const;

export const PASSWORD_RULE = "영문·숫자 포함 8자 이상";

export const LOGIN_LOCK_COUNT = 5;
export const LOGIN_LOCK_MINUTES = 5;

export const CODE_LENGTH = 6;
export const CODE_SECONDS = 180;
export const CODE_MAX_TRIES = 5;
export const RESEND_SECONDS = 59;

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 10;
