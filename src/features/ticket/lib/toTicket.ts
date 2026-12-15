import { COUNTRY_LABEL, MY_COUNTRY, toCountryCode } from "@/shared/constants/country";
import type { ClosedReason, CoproductionStatus } from "@/features/coproduction/types";
import {
  toDaysLeft,
  toDeadlineLabel,
  toDotDate,
  toMonthDay,
  toRemainingLabel,
} from "@/features/ticket/lib/ticketDate";
import { monthDayLabel } from "@/features/artistMode/lib/serverMap";
import type {
  Ticket,
  TicketAmounts,
  TicketEscrowTerms,
  TicketItem,
  TicketStatus,
  TicketStepKey,
} from "@/features/ticket/types";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";
import { translated } from "@/shared/lib/translation";
import type {
  DisplayAmounts,
  TicketListItem as Item,
  TicketListItemDisplayState as ItemDisplayState,
  TicketListItemStatus as ItemStatus,
  TicketDetailsAmounts,
  TicketDetailsProjectSummary,
  TicketListProjectSummary,
  TicketDetails,
  TicketDetailsTimelineStepStep as TimelineStepStep,
  TicketPaymentDetails,
  TicketRefund,
} from "@/shared/api/generated/model";

// 목록 · 상세가 같은 모양의 프로젝트 요약 · 금액을 쓴다 (스키마 이름만 다름)
type ProjectSummary = TicketListProjectSummary | TicketDetailsProjectSummary;
type Amounts = TicketDetailsAmounts;

const DISPLAY_STATUS: Record<ItemDisplayState, TicketStatus> = {
  BOARDING: "boarding",
  WAITING: "waiting",
  PAYMENT_PENDING: "paymentDue",
  DEPARTURE_PENDING: "awaitingLaunch",
  DEPARTED: "launched",
  RECEIVED: "received",
  RECRUIT_FAILED: "failed",
  PAYMENT_EXPIRED: "expired",
  CANCELLED: "cancelled",
  WAITING_ENDED: "waitEnded",
};

// displayState 가 없을 때만 원래 상태로 고른다
const RAW_STATUS: Record<ItemStatus, TicketStatus> = {
  BOARDING: "boarding",
  WAITING: "waiting",
  PAYMENT_PENDING: "paymentDue",
  DEPARTURE_PENDING: "awaitingLaunch",
  // 명세: 결제 완료 후 작가가 제작 중이면 출항 대기
  PRODUCTION: "awaitingLaunch",
  SHIPPED: "launched",
  RECEIVED: "received",
  CANCELLED: "cancelled",
  EXPIRED: "expired",
  RECRUIT_FAILED: "failed",
  WAITING_ENDED: "waitEnded",
};

const PROJECT_STATUS: Record<
  NonNullable<ProjectSummary["status"]>,
  { status: CoproductionStatus; closed?: ClosedReason }
> = {
  RECRUITING: { status: "recruiting" },
  PAYMENT: { status: "paying" },
  PRODUCTION: { status: "producing" },
  SHIPPED: { status: "shipped" },
  FAILED: { status: "recruiting", closed: "underTarget" },
  TAKEN_DOWN: { status: "recruiting", closed: "removed" },
};

const ACTIVE_STATUSES: TicketStatus[] = [
  "boarding",
  "paymentDue",
  "waiting",
  "awaitingLaunch",
  "launched",
];

const TIMELINE_STEP: Record<TimelineStepStep, TicketStepKey> = {
  BOARDED: "boarded",
  GOAL_REACHED: "goal",
  PAYMENT: "paid",
  DEPARTED: "launched",
  PRODUCTION: "producing",
  SHIPPED: "shippedOut",
  ARRIVED_AT_HUB: "arrived",
  LOCAL_DELIVERY: "delivering",
};

// 생성 타입 Delivery 는 알림 발송 결과와 이름이 겹친 스키마라 Notion 뱃표 상세 명세 기준으로 읽는다
interface TicketDelivery {
  carrier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  shippedAt?: string | null;
  receivedAt?: string | null;
}

export const toTicketStatus = (displayState?: ItemDisplayState, status?: ItemStatus) => {
  if (displayState) return DISPLAY_STATUS[displayState];
  return status ? RAW_STATUS[status] : undefined;
};

const toTicketItem = (
  project: ProjectSummary | undefined,
  mine: { boardingNumber?: number; waitingNumber?: number; quantity?: number },
): TicketItem => {
  const projectStatus = project?.status ? PROJECT_STATUS[project.status] : undefined;

  return {
    id: String(project?.projectId ?? ""),
    title: translated(project?.translation, "title", project?.title) ?? "",
    // 목록 요약에는 artistId 가 없고 상세 요약에만 있다
    artistId: String(project && "artistId" in project ? (project.artistId ?? "") : ""),
    artistName: project?.artistName ?? "",
    image: resolveFileUrl(project?.thumbnailUrl) ?? "",
    imageFit: "cover",
    achievementRate: project?.achievementRate ?? undefined,
    fundedAmount: project?.fundedAmount ?? undefined,
    goalAmount: project?.goalAmount ?? undefined,
    // 표시 통화 금액도 상세 요약에만 있다
    goalAmountText:
      project && "displayGoalAmount" in project
        ? formatPriceDisplay(project.displayGoalAmount)
        : undefined,
    fundedAmountText:
      project && "displayFundedAmount" in project
        ? formatPriceDisplay(project.displayFundedAmount)
        : undefined,
    status: projectStatus?.status ?? "recruiting",
    closed: projectStatus?.closed,
    boardingNumber: mine.boardingNumber,
    waitNumber: mine.waitingNumber,
    myQuantity: mine.quantity,
  };
};

const toAmounts = (amounts?: Amounts, display?: DisplayAmounts): TicketAmounts | undefined =>
  amounts?.totalAmount === undefined
    ? undefined
    : {
        goods: amounts.itemAmount ?? 0,
        bundleFee: amounts.bundleShippingFee ?? 0,
        tierQuantity: amounts.shippingTierQuantity,
        domesticFee: amounts.domesticShippingFee ?? 0,
        tax: amounts.dutiesAndTaxes ?? 0,
        total: amounts.totalAmount,
        totalUsd: amounts.totalAmountUsd ?? undefined,
        texts: {
          goods: formatPriceDisplay(display?.itemAmount),
          bundleFee: formatPriceDisplay(display?.bundleShippingFee),
          domesticFee: formatPriceDisplay(display?.domesticShippingFee),
          tax: formatPriceDisplay(display?.dutiesAndTaxes),
          total: formatPriceDisplay(display?.totalAmount),
        },
      };

// 내 뱃표 목록 항목
export const toTicket = (source: Item): Ticket | null => {
  const status = toTicketStatus(source.displayState, source.status);
  if (source.participationId === undefined || !status) return null;

  const item = toTicketItem(source.project, source);
  const deadline = source.paymentDeadline ?? source.recruitDeadline;

  return {
    id: String(source.participationId),
    country: source.countryCode ? toCountryCode(source.countryCode) : undefined,
    status,
    item: {
      ...item,
      currentQuantity: source.currentQuantity,
      goalQuantity: source.goalQuantity,
      daysLeft: toDaysLeft(source.recruitDeadline),
      remainingLabel: toRemainingLabel(deadline),
      paidPeople: source.paidCount,
      totalPeople: source.participantCount,
    },
    meta: {
      // 탑승 접수 시각 (대기 탑승은 대기 접수 시각)
      boardedAt: toDotDate(source.boardedAt),
      deadlineLabel: toDeadlineLabel(source.paymentDeadline),
      endedAt: toMonthDay(source.finishedAt),
      progressNote: source.progressNote,
      canConfirmReceipt: source.status === "SHIPPED",
    },
    paymentAmount: source.paymentAmount,
    refundAmount: source.refundAmount,
    paymentAmountText: formatPriceDisplay(source.displayPaymentAmount),
    refundAmountText: formatPriceDisplay(source.displayRefundAmount),
  };
};

// 뱃표 상세
export const toTicketDetail = (source: TicketDetails): Ticket | null => {
  const status = toTicketStatus(source.displayState, source.status);
  if (source.participationId === undefined || !status) return null;

  const progress = source.paymentProgress;
  const delivery = source.delivery as TicketDelivery | undefined;
  const steps: Partial<Record<TicketStepKey, string>> = {};
  // 서버 배열 순서 그대로 (날짜가 없는 단계는 날짜를 만들지 않는다)
  const timeline: TicketStepKey[] = [];
  let currentStep: TicketStepKey | undefined;
  let departedAt: string | undefined;
  source.timeline?.forEach(({ step, date, current }) => {
    if (!step) return;
    const key = TIMELINE_STEP[step];
    if (!key || timeline.includes(key)) return;
    timeline.push(key);
    const label = toMonthDay(date);
    if (label) steps[key] = label;
    if (key === "launched") departedAt = toDotDate(date);
    if (current) currentStep = key;
  });
  // 관리자가 내린 공동제작은 뱃표 진행 상태보다 우선한다 (지난 상태는 그 의미 그대로)
  const takenDown = source.project?.status === "TAKEN_DOWN";
  const shownStatus = takenDown && ACTIVE_STATUSES.includes(status) ? "failed" : status;
  const amounts = toAmounts(source.amounts, source.displayAmounts);
  const method = source.payment?.method;

  return {
    id: String(source.participationId),
    country: source.countryCode ? toCountryCode(source.countryCode) : undefined,
    status: shownStatus,
    item: {
      ...toTicketItem(source.project, source),
      remainingLabel: toRemainingLabel(progress?.paymentDeadline),
      paidPeople: progress?.paidCount,
      // 탑승 인원: 최상위 participantCount 가 상태와 상관없이 온다 (12/04)
      totalPeople:
        source.participantCount ?? source.share?.participantCount ?? progress?.participantCount,
    },
    meta: {
      boardedAt: toDotDate(source.boardedAt),
      deadlineLabel: toDeadlineLabel(progress?.paymentDeadline),
      departedAt: toDotDate(source.share?.departedAt) ?? departedAt,
      steps,
      timeline: timeline.length > 0 ? timeline : undefined,
      currentStep,
      carrier: delivery?.carrier ?? undefined,
      trackingNumber: delivery?.trackingNumber ?? undefined,
      trackingUrl: delivery?.trackingUrl ?? undefined,
      endedAt: toMonthDay(delivery?.receivedAt ?? source.closure?.closedAt),
      canConfirmReceipt: source.status === "SHIPPED",
    },
    paymentAmount: amounts?.total,
    refundAmount: source.closure?.refundAmount,
    paymentAmountText: amounts?.texts?.total,
    refundAmountText: formatPriceDisplay(source.closure?.displayRefundAmount),
    amounts,
    payment: source.payment?.paymentId
      ? {
          paymentId: source.payment.paymentId,
          method: method === "USDC" ? "usdc" : method === "CARD" ? "card" : undefined,
          paidAt: source.payment.paidAt,
        }
      : undefined,
    paymentProgress:
      progress?.paidCount != null && progress.participantCount != null
        ? { paidCount: progress.paidCount, participantCount: progress.participantCount }
        : undefined,
  };
};

// 결제 조회의 환불 진행(refund)을 뱃표 환불 금액에 반영한다. 표시 통화 금액(displayAmount)이 먼저, 없으면 상세 closure 값
export const withRefundDisplay = (ticket: Ticket, refund?: TicketRefund | null): Ticket => {
  if (!refund) return ticket;
  return {
    ...ticket,
    refundAmount: ticket.refundAmount ?? refund.amount,
    refundAmountText: formatPriceDisplay(refund.displayAmount) ?? ticket.refundAmountText,
  };
};

// 결제 조회 → 안전결제 조건. 키가 없으면(연동 전) 막지 않고, null 이면 발송 기한이 없다고 본다 (카드 결제 제외)
export const toEscrowTerms = (details?: TicketPaymentDetails): TicketEscrowTerms => {
  const shipDeadline = details?.shipDeadline || undefined;
  return {
    artistWalletAddress: details?.artistWalletAddress?.trim() || undefined,
    shipDeadline,
    shipDeadlineLabel: monthDayLabel(shipDeadline) || undefined,
    shipDeadlineMissing:
      details !== undefined && details.shipDeadline === null && details.method?.type !== "CARD",
  };
};

// 뱃표 도착 나라 이름 (서버 값이 없으면 기본 나라)
export const ticketCountryLabel = (ticket: Pick<Ticket, "country">) =>
  COUNTRY_LABEL[ticket.country ?? MY_COUNTRY];
