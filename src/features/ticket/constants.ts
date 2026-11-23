import type {
  ActiveTicketGroup,
  ActiveTicketStatus,
  PastTicketGroup,
  PastTicketStatus,
} from "@/features/ticket/types";

export const ACTIVE_STATUS_ORDER: ActiveTicketStatus[] = [
  "boarding",
  "paymentDue",
  "waiting",
  "awaitingLaunch",
  "launched",
];

export const ACTIVE_GROUP_ORDER: ActiveTicketGroup[] = [
  "boarding",
  "paymentDue",
  "awaitingLaunch",
  "launched",
];

export const ACTIVE_GROUP_OF: Record<ActiveTicketStatus, ActiveTicketGroup> = {
  boarding: "boarding",
  paymentDue: "paymentDue",
  waiting: "paymentDue",
  awaitingLaunch: "awaitingLaunch",
  launched: "launched",
};

export const ACTIVE_GROUP_LABEL: Record<ActiveTicketGroup, string> = {
  boarding: "탑승 중",
  paymentDue: "결제 대기",
  awaitingLaunch: "출항 대기",
  launched: "출항 완료",
};

export const PAST_GROUP_OF: Record<PastTicketStatus, PastTicketGroup> = {
  received: "received",
  cancelled: "ended",
  failed: "ended",
  expired: "ended",
  waitEnded: "ended",
};

export const PAST_GROUP_LABEL: Record<PastTicketGroup, string> = {
  received: "수령 완료",
  ended: "모집 실패·결제 기한 초과",
};
