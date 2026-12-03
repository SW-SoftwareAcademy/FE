import { getApiErrorMessage, isApiError } from "@/shared/api/apiError";
import { tr } from "@/shared/i18n";

// 모집 · 결제 마감 연장이 예상 발송일에 닿으면 409 PROJECT409_52
export const DEADLINE_PAST_SHIPPING = "PROJECT409_52";

export const DEADLINE_PAST_SHIPPING_MESSAGE =
  "예상 발송일보다 늦게 연장할 수 없어요 · 발송일을 먼저 바꿔 주세요";

// 배 관리 동작 실패 문구 (연장 → 발송일 충돌은 앱 문구, 나머지는 서버 문구)
export const shipActionErrorMessage = (error: unknown, fallback: string) => {
  if (isApiError(error) && error.code === DEADLINE_PAST_SHIPPING) {
    return tr(DEADLINE_PAST_SHIPPING_MESSAGE);
  }
  return getApiErrorMessage(error, fallback);
};

// 결제 기한 연장: 새 마감 날짜가 예상 발송일 이후면 서버에 보내기 전에 막는다
export const extendPastShipping = (deadlineKey: string, expectedShipKey?: string) =>
  Boolean(expectedShipKey) && deadlineKey >= (expectedShipKey ?? "");
