// 안전결제 상태 → 뱃표 상세 안내 문구 (체인 기준 상태)
import type { EscrowStatus } from "@/features/web3/api/escrowApi";
import { formatUnits } from "@/features/web3/lib/usdcUnits";
import { parseServerDate } from "@/shared/api/serverDate";
import { tr } from "@/shared/i18n";

const PENDING_TEXT: Record<NonNullable<EscrowStatus["pending"]>["kind"], string> = {
  DEPOSIT: "결제를 블록체인에서 확인하고 있어요",
  CLAIM_REFUND: "환불을 블록체인에서 확인하고 있어요",
  CONFIRM_RECEIPT: "구매확정을 블록체인에서 확인하고 있어요",
  DISPUTE: "신고를 블록체인에서 확인하고 있어요",
};

const formatDate = (iso: string | null) => {
  const date = iso ? parseServerDate(iso) : undefined;
  return date
    ? tr("{{month}}월 {{day}}일", { month: date.getMonth() + 1, day: date.getDate() })
    : "-";
};

const formatDateTime = (iso: string) => {
  const date = parseServerDate(iso);
  return date
    ? tr("{{month}}월 {{day}}일 {{hour}}시", {
        month: date.getMonth() + 1,
        day: date.getDate(),
        hour: date.getHours(),
      })
    : "-";
};

// serverShipDeadline: 앱 서버 결제 조회의 발송 기한 (있으면 우선)
export const describeEscrow = (
  status: EscrowStatus,
  serverShipDeadline?: string | null,
): [string, string] | null => {
  const amount = status.amount ? `${formatUnits(status.amount)} USDC` : "";
  const deadline = formatDate(serverShipDeadline || status.shipDeadline);
  if (status.pending) return [PENDING_TEXT[status.pending.kind], "확인되면 자동으로 바뀌어요"];
  switch (status.state) {
    case "FUNDED":
      return [
        "안전결제로 보관 중이에요",
        tr("{{amount}} · 작가가 {{deadline}}까지 발송하지 않으면 환불받을 수 있어요", {
          amount,
          deadline,
        }),
      ];
    case "SHIPPED":
      // 도착이 기록되면 5일 뒤 자동 구매확정 (그 안에만 신고 가능)
      return status.autoConfirmAt
        ? [
            "배송이 도착했어요",
            tr("{{date}}에 자동으로 구매확정돼요 · 문제가 있으면 그 전에 신고해 주세요", {
              date: formatDateTime(status.autoConfirmAt),
            }),
          ]
        : ["집화가 확인됐어요", "받고 나서 구매확정해 주세요 · 문제가 있으면 신고할 수 있어요"];
    case "DISPUTED":
      return ["신고를 살펴보고 있어요", "확인이 끝날 때까지 작가 정산이 멈춰 있어요"];
    case "RELEASED":
      return status.transactions.some((tx) => tx.kind === "AUTO_CONFIRM")
        ? ["자동으로 구매확정됐어요", tr("{{amount}}가 작가에게 정산됐어요", { amount })]
        : ["구매확정했어요", tr("{{amount}}가 작가에게 정산됐어요", { amount })];
    case "REFUNDED":
      return ["환불됐어요", tr("{{amount}}가 내 지갑으로 돌아왔어요", { amount })];
    default:
      return null;
  }
};
