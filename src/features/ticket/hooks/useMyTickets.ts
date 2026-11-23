import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { applyMine } from "@/features/coproduction/lib/applyMine";
import { useBoardingStore } from "@/features/coproduction/store/boardingStore";
import { getMyTicketSources } from "@/features/ticket/api/ticketApi";
import { toPastTicket, toTicket } from "@/features/ticket/lib/toTicket";
import { useTicketStore } from "@/features/ticket/store/ticketStore";
import type { Ticket } from "@/features/ticket/types";

const toDate = (iso: string) => iso.slice(0, 10).replaceAll("-", ".");

export default function useMyTickets() {
  const query = useQuery({ queryKey: ["myTicketSources"], queryFn: getMyTicketSources });
  const { boardings, waitlists, payments } = useBoardingStore();
  const receivedAt = useTicketStore((state) => state.receivedAt);

  const tickets = useMemo(() => {
    if (!query.data) return [];

    const { items, past } = query.data;
    const current = items.flatMap((item): Ticket[] => {
      const boarding = boardings[item.id];
      const mine = applyMine(item, {
        boarding,
        waitlist: waitlists[item.id],
        payment: payments[item.id],
      });
      const ticket = toTicket(
        mine,
        receivedAt[item.id],
        boarding ? toDate(boarding.boardedAt) : undefined,
      );

      if (boarding === null && item.boardingNumber) {
        return [
          {
            id: `${item.id}-cancelled`,
            status: "cancelled",
            item,
            meta: { boardedAt: toDate(new Date().toISOString()) },
          },
        ];
      }

      return ticket ? [ticket] : [];
    });
    const pastTickets = past
      .map((source) =>
        toPastTicket(
          source,
          items.find(({ id }) => id === source.coproductionId),
        ),
      )
      .filter((ticket): ticket is Ticket => ticket !== null);

    return [...current, ...pastTickets];
  }, [query.data, boardings, waitlists, payments, receivedAt]);

  return { ...query, tickets };
}
