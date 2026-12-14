import { ApiError } from "@/shared/api/apiError";
import type { PaymentReminderResult } from "@/shared/api/generated/model/paymentReminderResult";
import { parseServerDate } from "@/shared/api/serverDate";
import { tr } from "@/shared/i18n";

// 결제 다시 알리기 결과의 실제 수신 인원 (명세의 recipientCount, 없으면 notifiedCount·sentCount)
export const reminderRecipientCount = (result: PaymentReminderResult) => {
  const raw = result as PaymentReminderResult & { recipientCount?: number | null };
  return raw.recipientCount ?? result.notifiedCount ?? result.sentCount ?? undefined;
};

// 0명이면 보낸 것처럼 말하지 않는다 (0명 요청은 서버가 쿨다운을 쓰지 않는다)
export const reminderResultMessage = (result: PaymentReminderResult) => {
  const count = reminderRecipientCount(result);
  if (count === undefined) return tr("결제 알림을 보냈어요");
  if (count <= 0) return tr("지금 결제 알림을 받을 탑승자가 없어요");
  return tr("{{n}}명에게 결제 알림을 보냈어요", { n: count });
};

// 다음에 보낼 수 있는 시각 (성공 응답 또는 429 Retry-After)
export const reminderNextAt = (result?: PaymentReminderResult | null) =>
  result ? (result.nextReminderAvailableAt ?? result.nextAvailableAt ?? undefined) : undefined;

export const cooldownUntilFromError = (error: unknown, now = Date.now()) => {
  if (!(error instanceof ApiError) || error.status !== 429) return undefined;
  if (error.retryAfterSeconds === undefined) return undefined;
  return new Date(now + error.retryAfterSeconds * 1000).toISOString();
};

interface RemindableInput {
  pendingPeople: number;
  canRemind?: boolean;
  paymentDeadline?: string;
  nextReminderAvailableAt?: string;
  now?: number;
}

// 버튼 활성: 결제 대기 인원 · 서버 canRemind · 결제 기한 · 다음 발송 가능 시각
export const canSendReminder = ({
  pendingPeople,
  canRemind,
  paymentDeadline,
  nextReminderAvailableAt,
  now = Date.now(),
}: RemindableInput) => {
  if (pendingPeople <= 0 || canRemind === false) return false;
  const due = parseServerDate(paymentDeadline);
  if (due && due.getTime() <= now) return false;
  const next = parseServerDate(nextReminderAvailableAt);
  return !(next && next.getTime() > now);
};
