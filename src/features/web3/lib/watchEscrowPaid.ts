// USDC 안전결제 뒤: 체인 확인 → 서버가 뱃표를 결제 완료로 바꾸기까지 시간이 걸린다.
// 그동안 뱃표 상세를 짧은 간격으로 다시 읽고, 결제 대기에서 벗어나면 목록 · 마이 요약까지 새로 불러온다.
import { getGetParticipationQueryOptions } from "@/shared/api/generated/boat-ticket/boat-ticket";
import { invalidateApi, queryClient } from "@/shared/api/queryClient";

export const PAID_POLL_MS = 5000;
// 최대 5분
export const PAID_POLL_LIMIT = 60;

const watching = new Set<number>();

// 뱃표 목록 · 상세 · 결제 · 결제 대기 배너(pendingPayment) · 마이 요약 · 공동제작 결제 현황
export const refreshParticipations = () =>
  invalidateApi("/api/v1/participations", "/api/v1/projects", "/api/v1/members/me");

const stillPaymentPending = async (participationId: number) => {
  try {
    const ticket = await queryClient.fetchQuery({
      ...getGetParticipationQueryOptions(participationId),
      staleTime: 0,
    });
    return ticket?.displayState === "PAYMENT_PENDING" || ticket?.status === "PAYMENT_PENDING";
  } catch {
    // 잠깐 실패해도 다음 주기에 다시 본다
    return true;
  }
};

export const watchEscrowPaid = (participationId: number) => {
  if (watching.has(participationId)) return;
  watching.add(participationId);
  let tries = 0;

  const tick = async () => {
    tries += 1;
    const pending = await stillPaymentPending(participationId);
    if (pending && tries < PAID_POLL_LIMIT) {
      setTimeout(tick, PAID_POLL_MS);
      return;
    }
    watching.delete(participationId);
    await refreshParticipations();
  };

  setTimeout(tick, PAID_POLL_MS);
};
