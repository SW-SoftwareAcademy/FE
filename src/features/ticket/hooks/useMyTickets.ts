import { useMemo } from "react";
import { toTicket, toTicketStatus } from "@/features/ticket/lib/toTicket";
import type { Ticket, TicketStatus, TicketTab } from "@/features/ticket/types";
import { useGetMyParticipationsInfinite } from "@/shared/api/generated/boat-ticket/boat-ticket";
import type { TicketListItemDisplayState as ItemDisplayState } from "@/shared/api/generated/model";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { STALE_TIME } from "@/shared/api/queryClient";
import { useSessionStore } from "@/shared/stores/sessionStore";

const TAB_PARAM = { active: "ACTIVE", past: "PAST" } as const;

const toTickets = (items: Parameters<typeof toTicket>[0][]) =>
  items.map(toTicket).filter((ticket): ticket is Ticket => ticket !== null);

// 탭별 내 뱃표 (무한 스크롤)
export function useMyTicketList(tab: TicketTab) {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const query = useGetMyParticipationsInfinite(
    { tab: TAB_PARAM[tab] },
    {
      query: {
        ...pageInfiniteOptions,
        enabled: isLoggedIn,
        // 결제 대기·탑승 중 같은 상태가 자주 바뀐다. 앱으로 돌아오면 늘 다시 받는다
        staleTime: STALE_TIME.short,
        refetchOnWindowFocus: "always",
      },
    },
  );
  const pages = query.data?.pages;

  const tickets = useMemo(() => toTickets(flattenPages(pages)), [pages]);

  // 선택한 탭 전체의 상태별 개수 (서버 counts, displayState 기준)
  const counts = useMemo(() => {
    const result: Partial<Record<TicketStatus, number>> = {};
    Object.entries(pages?.[0]?.counts ?? {}).forEach(([state, count]) => {
      const status = toTicketStatus(state as ItemDisplayState);
      if (status) result[status] = (result[status] ?? 0) + count;
    });
    return result;
  }, [pages]);

  return { ...query, tickets, counts, pendingPayment: pages?.[0]?.pendingPayment };
}

// 진행 중 + 지난 뱃표 (마이페이지 등 개수·찾기용)
export default function useMyTickets() {
  const active = useMyTicketList("active");
  const past = useMyTicketList("past");
  const tickets = useMemo(
    () => [...active.tickets, ...past.tickets],
    [active.tickets, past.tickets],
  );

  return {
    tickets,
    isPending: active.isPending || past.isPending,
    isError: active.isError || past.isError,
    refetch: () => Promise.all([active.refetch(), past.refetch()]),
  };
}
