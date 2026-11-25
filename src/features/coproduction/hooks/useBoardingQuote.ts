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
  // 예상 합계의 달러 환산값 (정수 달러. 예: ₩30,550 → 26)
  totalUsd?: number;
  expectedWaitingNumber?: number;
  // 내 나라 배에 지금 실린 수량과 적용한 개당 묶음 배송비
  boatQuantity?: number;
  perUnitFee?: number;
}

// 견적의 묶음 배송비 (생성 타입 Shipping 은 이름이 겹친 공동제작 상세 스키마라 Notion 명세 기준으로 읽는다)
interface QuoteShipping {
  countryQuantity?: number;
  feePerUnit?: number;
  bundleShippingFee?: number;
  nextTierQuantity?: number | null;
  nextTierFeePerUnit?: number | null;
}

const toQuoteAmounts = (quote: BoardingQuote): QuoteAmounts => {
  const goods = quote.itemAmount ?? 0;
  const domesticFee = quote.domesticShippingFee ?? 0;
  const tax = quote.dutiesAndTaxes ?? 0;
  const total = quote.totalAmount ?? 0;
  const shipping = quote.shipping as QuoteShipping | undefined;

  return {
    goods,
    // 묶음 배송비 합계가 없으면 합계에서 나머지를 뺀다
    bundleFee: shipping?.bundleShippingFee ?? Math.max(0, total - goods - domesticFee - tax),
    domesticFee,
    tax,
    total,
    totalUsd: quote.totalAmountUsd,
    expectedWaitingNumber: quote.expectedWaitingNumber,
    boatQuantity: shipping?.countryQuantity,
    perUnitFee: shipping?.feePerUnit,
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
