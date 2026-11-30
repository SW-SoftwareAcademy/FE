import { NICKNAME_MAX, NICKNAME_MIN } from "@/features/auth/constants";
import { tr } from "@/shared/i18n";

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

// 서버 규칙: 영문과 숫자를 포함한 8~64자
export const isValidPassword = (value: string) =>
  value.length >= 8 && value.length <= 64 && /[A-Za-z]/.test(value) && /\d/.test(value);

// Swagger check-name 규칙: 팬 닉네임·작가 활동명 모두 2~10자, 작가 활동명은 단어 사이 공백 허용·연속 공백은 하나로
export const normalizeName = (value: string, allowSpace = false) =>
  allowSpace ? value.trim().replace(/\s+/g, " ") : value.trim();

export const nicknameError = (value: string, allowSpace = false) => {
  const trimmed = normalizeName(value, allowSpace);
  if (trimmed.length < NICKNAME_MIN || trimmed.length > NICKNAME_MAX) {
    return tr("{{min}}~{{max}}자로 입력해 주세요", { min: NICKNAME_MIN, max: NICKNAME_MAX });
  }
  const pattern = allowSpace ? /^[가-힣A-Za-z0-9 ]+$/ : /^[가-힣A-Za-z0-9]+$/;
  if (!pattern.test(trimmed)) {
    return allowSpace
      ? tr("한글·영문·숫자·띄어쓰기만 쓸 수 있어요")
      : tr("한글·영문·숫자만 쓸 수 있어요");
  }
  return undefined;
};

export const formatTimer = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
