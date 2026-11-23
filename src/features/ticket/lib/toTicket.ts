import { TICKET_META } from "@/features/ticket/api/ticketMock";
import type { CoproductionDetail } from "@/features/coproduction/types";
import type { PastTicketSource, Ticket, TicketStatus } from "@/features/ticket/types";

const getStatus = (item: CoproductionDetail, received: boolean): TicketStatus | null => {
  if (item.closed) return item.boardingNumber ? "failed" : null;
  if (item.waitNumber && !item.boardingNumber) return "waiting";
  if (!item.boardingNumber) return null;
  if (item.status === "recruiting") return "boarding";
  if (item.status === "paying") return item.myPaid ? "awaitingLaunch" : "paymentDue";
  if (item.status !== "shipped") return "awaitingLaunch";

  return received ? "received" : "launched";
};

export const toTicket = (
  item: CoproductionDetail,
  receivedAt: string | undefined,
  boardedAt: string | undefined,
): Ticket | null => {
  const status = getStatus(item, receivedAt !== undefined);
  if (!status) return null;

  const meta = TICKET_META[item.id] ?? {};

  return {
    id: item.id,
    status,
    item,
    meta: {
      ...meta,
      boardedAt: boardedAt ?? meta.boardedAt,
      endedAt: receivedAt ? receivedAt.slice(5, 10).replace("-", ".") : meta.endedAt,
    },
  };
};

export const toPastTicket = (
  source: PastTicketSource,
  item: CoproductionDetail | undefined,
): Ticket | null =>
  item
    ? {
        id: source.id,
        status: source.status,
        item: {
          ...item,
          boardingNumber: source.boardingNumber,
          waitNumber: source.waitNumber,
          myQuantity: source.quantity,
        },
        meta: source.meta,
      }
    : null;
