import type { TicketPaymentDetails } from "@/shared/api/generated/model";

// 카드 결제 버튼을 열지 여부를 화면마다 같게 정한다 (뱃표 상세 · 공동제작 결제 · 카드 결제 화면)
// 서버 안전 재확인 주기(기본 30초)에 맞춰 승인 확인 중이면 결제 정보를 다시 읽는다
export const CHECKOUT_RECHECK_MS = 30_000;

type CheckoutState = NonNullable<TicketPaymentDetails["checkoutState"]>;

export const CHECKOUT_NOTICE: Partial<Record<CheckoutState, string>> = {
  WAITING: "카드 승인을 확인하고 있어요",
  FAILED: "카드 결제가 안 됐어요 · 기한 안에 다시 결제해 주세요",
  REVIEW_REQUIRED: "결제 확인이 필요해 살펴보고 있어요",
  PAID: "결제를 마쳤어요",
  REFUNDED: "결제한 금액을 모두 돌려드렸어요",
  CANCELLED: "카드 승인이 취소됐어요",
  EXPIRED: "결제 기한이 지났어요",
};

export interface CheckoutGate {
  // 결제창을 새로 열 수 있는지
  canPay: boolean;
  // 승인 확인 중이라 재청구 대신 다시 확인만 할 수 있는지
  reviewing: boolean;
  notice?: string;
}

// REVIEW_REQUIRED 는 서버 canPay 와 상관없이 막고, 승인 대기(WAITING)는 서버가 다시 결제를 막을 때만 확인 중으로 본다
export const toCheckoutGate = (
  payment?: Pick<TicketPaymentDetails, "checkoutState" | "canPay"> | null,
): CheckoutGate => {
  const state = payment?.checkoutState ?? undefined;
  const serverCanPay = payment?.canPay !== false;
  const reviewing =
    state === "REVIEW_REQUIRED" || (state === "WAITING" && payment?.canPay === false);
  const canPay = serverCanPay && !reviewing;
  const notice =
    state && (reviewing || !canPay || state === "FAILED") ? CHECKOUT_NOTICE[state] : undefined;

  return { canPay, reviewing, notice };
};
