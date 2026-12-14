import { toTicketDetail } from "@/features/ticket/lib/toTicket";
import {
  useGetParticipation,
  useGetParticipationPayment,
} from "@/shared/api/generated/boat-ticket/boat-ticket";
import { STALE_TIME } from "@/shared/api/queryClient";
import { CHECKOUT_RECHECK_MS, toCheckoutGate } from "@/features/ticket/lib/checkoutGate";

// 라우트의 뱃표 ID(문자열) → 서버 ID. 숫자가 아니면 요청하지 않는다
export const toServerId = (ticketId?: string) => {
  const id = Number(ticketId);
  return Number.isInteger(id) && id > 0 ? id : undefined;
};

// 뱃표 상세
export default function useTicketQuery(ticketId?: string) {
  const participationId = toServerId(ticketId);

  return useGetParticipation(participationId ?? 0, undefined, {
    query: { enabled: participationId !== undefined, select: toTicketDetail },
  });
}

// 결제 정보 (결제 대기·확인 필요·실패·완료·환불 상태는 자주 바뀐다)
export function useTicketPayment(ticketId?: string, enabled = true) {
  const participationId = toServerId(ticketId);

  return useGetParticipationPayment(participationId ?? 0, undefined, {
    query: {
      enabled: enabled && participationId !== undefined,
      staleTime: STALE_TIME.short,
      // 승인 확인 중이면 서버 재확인 주기마다 다시 읽는다
      refetchInterval: (query) =>
        toCheckoutGate(query.state.data).reviewing ? CHECKOUT_RECHECK_MS : false,
    },
  });
}
