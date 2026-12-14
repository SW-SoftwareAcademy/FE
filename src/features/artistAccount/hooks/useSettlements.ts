import { useMemo } from "react";
import { monthDayLabel } from "@/features/artistMode/lib/serverMap";
import type {
  PayoutAccounts,
  SettlementDetail,
  SettlementItem,
} from "@/features/artistAccount/types";
import {
  useGetMySettlement,
  useGetMySettlementsInfinite,
} from "@/shared/api/generated/artist-settlement/artist-settlement";
import {
  useGetMyPayoutAccount,
  useSaveMyPayoutAccount,
} from "@/shared/api/generated/payout-account/payout-account";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";
import type { TranslationBlock } from "@/shared/api/generated/model";
import { tr } from "@/shared/i18n";
import { translated } from "@/shared/lib/translation";

// Swagger 응답 스키마가 Map·잘못된 타입이라 Notion 명세(A23·A24·A25) 응답 예시로 확정한 모양으로 읽는다
interface SettlementRow {
  projectId?: number;
  settlementId?: number | null;
  title?: string;
  // 정산 상태 (공동제작 상태로 쓰지 않는다)
  status?: "NOT_SETTLED" | "WAITING" | "COMPLETED" | "ON_HOLD" | null;
  // 공동제작 상태 (정산 status 와 별개)
  projectStatus?: string | null;
  projectDisplayState?: string | null;
  netAmount?: number | null;
  departedAt?: string | null;
  bankPaidAt?: string | null;
  thumbnailUrl?: string | null;
  paidQuantity?: number;
  translation?: TranslationBlock;
}

interface SettlementPage {
  content?: SettlementRow[];
  pageInfo?: { page?: number; totalPages?: number; totalElements?: number };
  summary?: { waitingAmount?: number; completedAmountForMonth?: number; month?: string };
  payoutDestination?: { bankAccountMasked?: string | null; walletAddressMasked?: string | null };
}

interface SettlementResponse {
  projectTitle?: string;
  // 공동제작 제목 번역 (키는 title)
  translation?: TranslationBlock;
  status?: string;
  grossAmount?: number;
  feeRate?: number;
  feeAmount?: number;
  netAmount?: number;
  card?: {
    grossAmount?: number;
    paidAt?: string | null;
    netAmount?: number;
    quantity?: number;
    paymentCount?: number;
  };
  usdc?: {
    grossAmount?: number;
    payoutAmountUsdc?: string | number;
    status?: string;
    paidAt?: string | null;
    quantity?: number;
    paymentCount?: number;
  };
  bankAccount?: { bankName?: string; accountNumberMasked?: string } | null;
  paidQuantity?: number;
  departedAt?: string | null;
  allCountriesShippedAt?: string | null;
}

interface PayoutResponse {
  bankAccount?: { bankName?: string; accountNumberMasked?: string; holderName?: string } | null;
  wallet?: { address?: string } | null;
  version?: number;
}

const stateOf = (row: SettlementRow): Pick<SettlementItem, "state" | "stateLabel"> => {
  if (row.status === "COMPLETED") {
    const paid = monthDayLabel(row.bankPaidAt);
    return {
      state: "done",
      stateLabel: paid ? tr("정산 완료 · {{date}}", { date: paid }) : tr("정산 완료"),
    };
  }
  if (row.status === "ON_HOLD") return { state: "waiting", stateLabel: tr("정산 보류") };
  if (row.status === "WAITING") return { state: "waiting", stateLabel: tr("정산 대기 · 발송 후") };
  return { state: "notYet", stateLabel: tr("정산 생성 전") };
};

// 공동제작 상태 배지 (Notion QA 전달 5절). 정산 status 와 섞지 않는다
const PROJECT_STATE_LABEL: Record<string, string> = {
  RECRUITING: "모집 중",
  PAYMENT: "결제 진행 중",
  PAYMENT_COMPLETE: "결제 완료",
  PRODUCTION: "제작 중",
  PRODUCTION_COMPLETE: "제작 완료",
  SHIPPED: "발송 완료",
  FAILED: "실패",
  TAKEN_DOWN: "내려감",
};

export const settlementProjectStateLabel = (row: {
  projectStatus?: string | null;
  projectDisplayState?: string | null;
}) => {
  const label =
    PROJECT_STATE_LABEL[row.projectDisplayState ?? ""] ??
    PROJECT_STATE_LABEL[row.projectStatus ?? ""];
  return label ? tr(label) : "";
};

export const toSettlementItem = (row: SettlementRow): SettlementItem => {
  const departed = monthDayLabel(row.departedAt);
  return {
    id: String(row.settlementId ?? `project-${row.projectId}`),
    settlementId: row.settlementId ? String(row.settlementId) : undefined,
    title: translated(row.translation, "title", row.title) ?? "",
    image: resolveFileUrl(row.thumbnailUrl) ?? "",
    summary: departed
      ? tr("{{n}}개 · {{date}} 출항", { n: row.paidQuantity ?? 0, date: departed })
      : settlementProjectStateLabel(row),
    // 정산 생성 전에는 금액이 없다 (0원으로 보이지 않게)
    amount: row.netAmount ?? undefined,
    ...stateOf(row),
  };
};

// 판매·정산 목록 + 합계 (month 생략 시 서버 기준 이번 달)
export function useSettlements(month?: string) {
  const query = useGetMySettlementsInfinite(month ? { month } : undefined, {
    query: {
      ...pageInfiniteOptions,
      getNextPageParam: (lastPage) =>
        pageInfiniteOptions.getNextPageParam(lastPage as SettlementPage),
      staleTime: STALE_TIME.default,
    },
  });
  const pages = query.data?.pages as SettlementPage[] | undefined;
  const items = useMemo(() => flattenPages(pages).map(toSettlementItem), [pages]);
  const first = pages?.[0];

  return {
    ...query,
    items,
    waitingAmount: first?.summary?.waitingAmount ?? 0,
    completedAmount: first?.summary?.completedAmountForMonth ?? 0,
    month: first?.summary?.month,
    destination: first?.payoutDestination,
  };
}

// 결제 수단 줄 이름: 수량·건수가 오면 "카드 결제 · 12개 (5건)", 없으면 이름만
const methodLabel = (name: string, method?: { quantity?: number; paymentCount?: number }) => {
  if (method?.quantity === undefined || method.quantity === null) return tr(name);
  return method.paymentCount === undefined || method.paymentCount === null
    ? tr("{{method}} · {{n}}개", { method: tr(name), n: method.quantity })
    : tr("{{method}} · {{n}}개 ({{count}}건)", {
        method: tr(name),
        n: method.quantity,
        count: method.paymentCount,
      });
};

export const toSettlementDetail = (raw: unknown): SettlementDetail => {
  const detail = raw as SettlementResponse;
  const departed = monthDayLabel(detail.departedAt);
  const shipped = monthDayLabel(detail.allCountriesShippedAt);
  const bank = detail.bankAccount;
  const usdcPaid = detail.usdc?.status === "COMPLETED" ? detail.usdc : undefined;

  return {
    title: translated(detail.translation, "title", detail.projectTitle) ?? "",
    summary: departed
      ? tr("{{n}}개 · {{date}} 출항", { n: detail.paidQuantity ?? 0, date: departed })
      : tr("{{n}}개", { n: detail.paidQuantity ?? 0 }),
    shippedLabel: shipped ? tr("{{date}} 발송 완료", { date: shipped }) : undefined,
    cardLabel: methodLabel("카드 결제", detail.card),
    cardAmount: detail.card?.grossAmount ?? 0,
    usdcLabel: methodLabel("USDC 결제", detail.usdc),
    usdcAmount: detail.usdc?.grossAmount ?? 0,
    grossAmount: detail.grossAmount ?? 0,
    feeRate: detail.feeRate ?? 0,
    feeAmount: detail.feeAmount ?? 0,
    netAmount: detail.netAmount ?? 0,
    bankLabel: bank ? `${bank.bankName ?? ""} ${bank.accountNumberMasked ?? ""}`.trim() : undefined,
    bankPaid: detail.card?.paidAt
      ? { date: monthDayLabel(detail.card.paidAt), amount: detail.card.netAmount ?? 0 }
      : undefined,
    usdcPaid: usdcPaid?.paidAt
      ? {
          date: monthDayLabel(usdcPaid.paidAt),
          amount: `${usdcPaid.payoutAmountUsdc ?? "0"} USDC`,
        }
      : undefined,
  };
};

export function useSettlementDetail(settlementId?: string) {
  const id = Number(settlementId);
  return useGetMySettlement(id, undefined, {
    query: { enabled: Number.isInteger(id) && id > 0, select: toSettlementDetail },
  });
}

const toPayout = (raw: unknown): PayoutAccounts => {
  const payout = raw as PayoutResponse;
  const bank = payout.bankAccount;
  return {
    bank: bank
      ? {
          name: bank.bankName ?? "",
          masked: bank.accountNumberMasked ?? "",
          holder: bank.holderName ?? "",
        }
      : null,
    wallet: payout.wallet?.address ? { address: payout.wallet.address } : null,
    version: payout.version ?? 0,
  };
};

// 정산 받을 곳 (계좌번호 원문은 받지 않는다)
export function usePayoutAccount() {
  return useGetMyPayoutAccount({ query: { select: toPayout, staleTime: STALE_TIME.long } });
}

export function useSavePayoutAccount() {
  return useSaveMyPayoutAccount({
    mutation: {
      onSuccess: () =>
        invalidateApi("/api/v1/artists/me/payout-account", "/api/v1/artists/me/settlements"),
    },
  });
}
