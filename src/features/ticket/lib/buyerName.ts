// 카드 결제 구매자 실명 (엑심베이 필수). 서버·기기에 저장하지 않고 결제 직전에 직접 받는다
export const BUYER_NAME_MAX = 50;

// 글자(라틴 · 한글 · 가나 · 한자 등)와 공백, 이름에 흔한 . ' - · ・ 만 받는다
const NAME_PATTERN = /^[\p{L}\p{M} .'\-·・]+$/u;
const HAS_LETTER = /\p{L}/u;

// 앞뒤 공백을 지우고 사이 공백은 하나로
export const normalizeBuyerName = (value: string) => value.trim().replace(/\s+/g, " ");

// 입력 오류 문구 (한국어 원문 키). 문제없으면 undefined
export const buyerNameError = (value: string) => {
  const name = normalizeBuyerName(value);
  if (!name) return "이름을 적어 주세요";
  if (name.length > BUYER_NAME_MAX) return "이름은 50자까지 적을 수 있어요";
  if (!NAME_PATTERN.test(name) || !HAS_LETTER.test(name)) return "이름은 글자로만 적어 주세요";
  return undefined;
};
