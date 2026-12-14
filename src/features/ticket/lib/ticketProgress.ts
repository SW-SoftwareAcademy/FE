import type { CoproductionStatus } from "@/features/coproduction/types";
import type { TicketMeta, TicketStatus, TicketStepKey } from "@/features/ticket/types";

// 서버 타임라인이 없을 때만 쓰는 순서 (서버 명세 순서와 같음: 제작 → 출항)
const FALLBACK_ORDER: TicketStepKey[] = [
  "boarded",
  "goal",
  "paid",
  "producing",
  "launched",
  "shippedOut",
  "arrived",
  "delivering",
];

// 서버 타임라인이 없을 때 뱃표 상태로 추정하는 지금 단계 (국제 발송은 우리 집 배송으로 보지 않는다)
const CURRENT_BY_STATUS: Partial<Record<TicketStatus, TicketStepKey>> = {
  boarding: "goal",
  paymentDue: "paid",
  waiting: "paid",
  launched: "shippedOut",
};

const AWAITING_STEP: Partial<Record<CoproductionStatus, TicketStepKey>> = {
  paying: "paid",
  paid: "producing",
  producing: "producing",
  made: "launched",
};

export interface ProgressStep {
  key: TicketStepKey;
  done: boolean;
  current: boolean;
  // 서버가 준 날짜만 (없으면 비움)
  date?: string;
}

// 진행 상황 단계: 서버 timeline 배열 순서와 current 를 그대로 쓴다
export const toProgressSteps = (
  status: TicketStatus,
  itemStatus: CoproductionStatus,
  meta: TicketMeta,
): ProgressStep[] => {
  const fromServer = Boolean(meta.timeline?.length);
  const keys = fromServer && meta.timeline ? meta.timeline : FALLBACK_ORDER;
  const currentKey = fromServer
    ? meta.currentStep
    : status === "awaitingLaunch"
      ? AWAITING_STEP[itemStatus]
      : CURRENT_BY_STATUS[status];
  const currentIndex = currentKey ? keys.indexOf(currentKey) : -1;

  return keys.map((key, index) => {
    const date = meta.steps?.[key];
    const done =
      currentIndex >= 0
        ? index < currentIndex
        : status === "received" || (fromServer && Boolean(date));
    return { key, done, current: index === currentIndex, date };
  });
};
