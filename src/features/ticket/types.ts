import type { CoproductionDetail } from "@/features/coproduction/types";

export type ActiveTicketStatus =
  "paymentDue" | "boarding" | "waiting" | "awaitingLaunch" | "producing" | "shipped";

export type PastTicketStatus = "received" | "cancelled" | "failed" | "expired" | "waitEnded";

export type TicketStatus = ActiveTicketStatus | PastTicketStatus;

export type TicketFilter = "all" | ActiveTicketStatus;

export type TicketStepKey =
  "boarded" | "goal" | "paid" | "launched" | "producing" | "shippedOut" | "arrived" | "delivering";

export interface TicketMeta {
  boardedAt?: string;
  option?: string;
  deadlineLabel?: string;
  steps?: Partial<Record<TicketStepKey, string>>;
  departedLabel?: string;
  carrier?: string;
  trackingNumber?: string;
  endedAt?: string;
}

export interface Ticket {
  id: string;
  status: TicketStatus;
  item: CoproductionDetail;
  meta: TicketMeta;
}

export interface PastTicketSource {
  id: string;
  coproductionId: string;
  status: PastTicketStatus;
  boardingNumber?: number;
  waitNumber?: number;
  quantity: number;
  meta: TicketMeta;
}
