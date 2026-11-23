export const AGE_GROUPS = ["14~19세", "20대", "30대", "40대", "50대 이상"] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number];

export const SIGNUP_COUNTRIES = ["JP", "US", "PH"] as const;

export type SignupCountry = (typeof SIGNUP_COUNTRIES)[number];

export const PASSWORD_RULE = "영문·숫자 포함 8자 이상";

export const LOGIN_LOCK_COUNT = 5;
export const LOGIN_LOCK_MINUTES = 5;

export const CODE_LENGTH = 6;
export const CODE_SECONDS = 180;
export const CODE_MAX_TRIES = 5;
export const RESEND_SECONDS = 59;

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 10;
