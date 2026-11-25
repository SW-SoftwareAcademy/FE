import { keepPreviousData } from "@tanstack/react-query";
import { toProjectId } from "@/features/coproduction/hooks/useCoproductionQuery";
import { useGetProjectQuote } from "@/shared/api/generated/boarding/boarding";
import type { BoardingQuote } from "@/shared/api/generated/model";
import { STALE_TIME } from "@/shared/api/queryClient";

export interface QuoteAmounts {
  goods: number;
  bundleFee: number;
  domesticFee: number;
  tax: number;
  total: number;
  totalUsd?: number;
  expectedWaitingNumber?: number;
}

const toQuoteAmounts = (quote: BoardingQuote): QuoteAmounts => {
  const goods = quote.itemAmount ?? 0;
  const domesticFee = quote.domesticShippingFee ?? 0;
  const tax = quote.dutiesAndTaxes ?? 0;
  const total = quote.totalAmount ?? 0;

  return {
    goods,
    // 원화 묶음 배송비는 따로 오지 않아 합계에서 나머지를 뺀다
    bundleFee: Math.max(0, total - goods - domesticFee - tax),
    domesticFee,
    tax,
    total,
    totalUsd: quote.totalAmountUsd,
    expectedWaitingNumber: quote.expectedWaitingNumber,
  };
};

// 현재 위치·수량 기준 서버 예상 금액 (로그인 필요)
export default function useBoardingQuote(id: string, quantity: number, enabled: boolean) {
  const projectId = toProjectId(id);

  return useGetProjectQuote(
    projectId,
    { quantity },
    {
      query: {
        enabled: enabled && projectId > 0 && quantity > 0,
        staleTime: STALE_TIME.short,
        placeholderData: keepPreviousData,
        retry: false,
        select: toQuoteAmounts,
      },
    },
  );
}
