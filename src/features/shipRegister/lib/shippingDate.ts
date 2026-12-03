// 예상 발송일 (yyyy-MM-dd, KST 날짜). USDC 안전결제는 이 날짜 23:59:59(KST)를 발송 기한으로 쓴다
import { tr } from "@/shared/i18n";
import { fromDateKey, toDateKey } from "@/shared/lib/dateKey";

// 등록 때 결제 마감을 따로 보내지 않으면 서버가 모집 마감 + 48시간으로 정한다
const PAYMENT_WINDOW_DAYS = 2;

export const addDays = (key: string, days: number) => {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
};

const todayKey = () => toDateKey(new Date());

// 등록 폼의 결제 마감 날짜 (모집 마감일 + 2일)
export const registerPaymentDueKey = (deadlineKey: string) =>
  addDays(deadlineKey, PAYMENT_WINDOW_DAYS);

// 고를 수 있는 첫날: 결제 마감 날짜와 오늘의 다음 날 중 늦은 날
export const minShippingDateKey = (paymentDueKey?: string, today = todayKey()) => {
  const afterToday = addDays(today, 1);
  if (!paymentDueKey) return afterToday;
  const afterPayment = addDays(paymentDueKey, 1);
  return afterPayment > afterToday ? afterPayment : afterToday;
};

const shortDate = (key: string) => {
  const date = fromDateKey(key);
  return tr("{{month}}월 {{day}}일", { month: date.getMonth() + 1, day: date.getDate() });
};

// 예상 발송일 검사: 오늘 · 결제 마감 날짜보다 뒤여야 한다 (서버 검증과 같음)
export const shippingDateError = (
  shippingKey: string | undefined,
  paymentDueKey: string | undefined,
  today = todayKey(),
) => {
  if (!shippingKey) return tr("예상 발송일을 골라 주세요");
  if (shippingKey <= today) return tr("예상 발송일은 오늘보다 뒤여야 해요");
  if (paymentDueKey && shippingKey <= paymentDueKey) {
    return tr("예상 발송일은 결제 마감({{date}})보다 뒤여야 해요", {
      date: shortDate(paymentDueKey),
    });
  }
  return undefined;
};
