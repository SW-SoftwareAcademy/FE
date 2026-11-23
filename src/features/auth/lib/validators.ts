import { NICKNAME_MAX, NICKNAME_MIN } from "@/features/auth/constants";

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export const isValidPassword = (value: string) =>
  value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);

export const nicknameError = (value: string, allowSpace = false) => {
  const trimmed = value.trim();
  if (trimmed.length < NICKNAME_MIN || trimmed.length > NICKNAME_MAX) {
    return `${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해 주세요`;
  }
  const pattern = allowSpace ? /^[가-힣A-Za-z0-9 ]+$/ : /^[가-힣A-Za-z0-9]+$/;
  if (!pattern.test(trimmed)) {
    return allowSpace ? "한글·영문·숫자·띄어쓰기만 쓸 수 있어요" : "한글·영문·숫자만 쓸 수 있어요";
  }
  return undefined;
};

export const formatTimer = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
