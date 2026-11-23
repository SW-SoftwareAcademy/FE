import type { ActiveTicketStatus } from "@/features/ticket/types";

export const ACTIVE_STATUS_ORDER: ActiveTicketStatus[] = [
  "paymentDue",
  "boarding",
  "waiting",
  "awaitingLaunch",
  "producing",
  "shipped",
];

export const ACTIVE_STATUS_LABEL: Record<ActiveTicketStatus, string> = {
  paymentDue: "결제 대기",
  boarding: "탑승 중",
  waiting: "대기 중",
  awaitingLaunch: "출항 대기",
  producing: "제작 중",
  shipped: "발송 완료",
};
