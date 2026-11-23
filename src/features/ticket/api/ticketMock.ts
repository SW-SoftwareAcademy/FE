import type { PastTicketSource, TicketMeta } from "@/features/ticket/types";

export const TICKET_META: Record<string, TicketMeta> = {
  "cp-dancheong-acrylic": {
    boardedAt: "2026.11.06",
    deadlineLabel: "11월 22일(일) 오후 3시",
    steps: { boarded: "11.06", goal: "11.19" },
  },
  "ship-moon-rabbit": { boardedAt: "2026.11.15", steps: { boarded: "11.15" } },
  "cp-minhwa-tiger-sticker": { boardedAt: "2026.11.20", steps: { boarded: "11.20" } },
  "cp-moon-rabbit-postcard": { boardedAt: "2026.11.17", steps: { boarded: "11.17" } },
  "cp-palace-acrylic-stand": {
    boardedAt: "2026.11.10",
    steps: { boarded: "11.10", goal: "11.18", paid: "11.19" },
  },
  "cp-palace-night-sticker": {
    boardedAt: "2026.10.28",
    option: "기본 세트",
    steps: { boarded: "10.28", goal: "11.10", paid: "11.12", launched: "11.13" },
  },
  "cp-norigae-keyring": {
    boardedAt: "2026.10.15",
    option: "청색",
    steps: {
      boarded: "10.15",
      goal: "10.29",
      paid: "10.31",
      launched: "11.02",
      producing: "11.05",
      shippedOut: "11.18",
      arrived: "11.21",
    },
    departedLabel: "11.22 출발",
    carrier: "야마토 운수",
    trackingNumber: "5678 1234 9012",
  },
  "cp-failed-moon-postcard": { boardedAt: "2026.10.20", endedAt: "11.04" },
  "cp-removed-keyring": { boardedAt: "2026.11.03", endedAt: "11.08" },
};

export const PAST_TICKET_SOURCES: PastTicketSource[] = [
  {
    id: "past-dancheong-postcard",
    coproductionId: "cp-dancheong-postcard",
    status: "expired",
    boardingNumber: 21,
    quantity: 1,
    meta: { boardedAt: "2026.10.02", deadlineLabel: "10월 15일 오후 3시", endedAt: "10.15" },
  },
  {
    id: "past-tiger-keyring-wait",
    coproductionId: "cp-dancheong-tiger-keyring",
    status: "waitEnded",
    waitNumber: 3,
    quantity: 2,
    meta: { boardedAt: "2026.09.14", endedAt: "09.30" },
  },
  {
    id: "past-hanbok-postcard",
    coproductionId: "cp-hanbok-girl-postcard",
    status: "received",
    boardingNumber: 5,
    quantity: 1,
    meta: { boardedAt: "2026.08.20", endedAt: "09.28" },
  },
];
