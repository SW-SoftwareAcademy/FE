import { COPRODUCTIONS } from "@/features/coproduction/api/coproductionMock";
import { PAST_TICKET_SOURCES } from "@/features/ticket/api/ticketMock";
import { delay } from "@/shared/lib/mock";

export const getMyTicketSources = async () => {
  await delay();

  return { items: COPRODUCTIONS, past: PAST_TICKET_SOURCES };
};
