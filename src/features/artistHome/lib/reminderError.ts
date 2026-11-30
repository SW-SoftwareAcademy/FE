import { ApiError } from "@/shared/api/apiError";
import { tr } from "@/shared/i18n";

// 결제 다시 알리기를 12시간 안에 또 보내면 429 PROJECT429_50 + Retry-After(남은 초)
const REMINDER_COOLDOWN = "PROJECT429_50";

export const toCooldownError = (error: unknown) => {
  if (!(error instanceof ApiError) || error.status !== 429) return error;
  const seconds = error.retryAfterSeconds;
  const left =
    seconds === undefined
      ? tr("잠시")
      : seconds >= 3600
        ? tr("{{n}}시간", { n: Math.ceil(seconds / 3600) })
        : tr("{{n}}분", { n: Math.max(1, Math.ceil(seconds / 60)) });
  return new ApiError({
    status: 429,
    code: error.code || REMINDER_COOLDOWN,
    message: tr("결제 알림은 12시간에 한 번 보낼 수 있어요 · {{left}} 뒤에 다시 보내 주세요", {
      left,
    }),
    retryAfterSeconds: seconds,
  });
};
