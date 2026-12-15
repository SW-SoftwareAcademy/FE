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

// 이전에 받아 둔 상세를 다시 받는 중인지: 받아 둔 지 오래됐으면 예전 상태(예: 탑승 중)를 잠깐 보였다가
// 바뀌어 깜빡이지 않게 새 응답이 올 때까지 불러오는 중으로 본다
export const isRefreshingOutdated = (
  query: { isFetching: boolean; isFetchedAfterMount: boolean; dataUpdatedAt: number },
  now = Date.now(),
) => query.isFetching && !query.isFetchedAfterMount && now - query.dataUpdatedAt > STALE_TIME.short;

// 뱃표 상세: 상태가 자주 바뀌어(결제 대기·탑승 중 등) 들어올 때마다 서버에서 다시 받는다
export default function useTicketQuery(ticketId?: string) {
  const participationId = toServerId(ticketId);

  return useGetParticipation(participationId ?? 0, undefined, {
    query: {
      enabled: participationId !== undefined,
      select: toTicketDetail,
      staleTime: 0,
      refetchOnMount: "always",
    },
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
