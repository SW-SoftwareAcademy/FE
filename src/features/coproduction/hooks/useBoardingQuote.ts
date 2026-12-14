import { keepPreviousData } from "@tanstack/react-query";
import { toProjectId } from "@/features/coproduction/hooks/useCoproductionQuery";
import { useGetProjectQuote } from "@/shared/api/generated/boarding/boarding";
import type { BoardingQuote } from "@/shared/api/generated/model";
import { STALE_TIME } from "@/shared/api/queryClient";
import { approxDisplay, formatPriceDisplay } from "@/shared/lib/priceDisplay";

export interface QuoteAmounts {
  goods: number;
  bundleFee: number;
  domesticFee: number;
  tax: number;
  total: number;
  // 예상 합계의 달러 환산값 (정수 달러. 예: ₩30,550 → 26)
  totalUsd?: number;
  // 서버가 계산한 사용자 통화 참고 금액 (예: '약 $26.40', 원화로 보는 사용자는 없음)
  approxTotal?: string;
  expectedWaitingNumber?: number;
  // 내 나라 배에 지금 실린 수량과 적용한 개당 묶음 배송비
  boatQuantity?: number;
  perUnitFee?: number;
  // 서버가 표시 통화로 환산한 개당 묶음 배송비 문구 (없으면 원화)
  perUnitFeeText?: string;
  nextTierQuantity?: number;
  nextTierFeePerUnit?: number;
  nextTierFeeText?: string;
  // 이 견적의 선택 수량 (최상위 quantity. 나라 누적 수량 boatQuantity 와 다르다)
  quantity?: number;
  // 회원 표시 통화 금액 문구 (displayAmounts). 없는 항목은 원화로 보여 준다
  texts?: {
    goods?: string;
    bundleFee?: string;
    domesticFee?: string;
    tax?: string;
    total?: string;
  };
}

export const toQuoteAmounts = (quote: BoardingQuote): QuoteAmounts => {
  const goods = quote.itemAmount ?? 0;
  const domesticFee = quote.domesticShippingFee ?? 0;
  const tax = quote.dutiesAndTaxes ?? 0;
  const total = quote.totalAmount ?? 0;
  const { shipping, displayAmounts: display } = quote;

  return {
    goods,
    // 묶음 배송비 합계가 없으면 합계에서 나머지를 뺀다
    bundleFee: shipping?.bundleShippingFee ?? Math.max(0, total - goods - domesticFee - tax),
    domesticFee,
    tax,
    total,
    totalUsd: quote.totalAmountUsd,
    approxTotal: approxDisplay(quote.displayAmounts?.totalAmount),
    expectedWaitingNumber: quote.expectedWaitingNumber,
    boatQuantity: shipping?.countryQuantity,
    perUnitFee: shipping?.feePerUnit,
    perUnitFeeText: formatPriceDisplay(shipping?.displayFeePerUnit),
    nextTierQuantity: shipping?.nextTierQuantity,
    nextTierFeePerUnit: shipping?.nextTierFeePerUnit,
    nextTierFeeText: formatPriceDisplay(shipping?.displayNextTierFeePerUnit),
    quantity: quote.quantity,
    texts: {
      goods: formatPriceDisplay(display?.itemAmount),
      bundleFee: formatPriceDisplay(display?.bundleShippingFee),
      domesticFee: formatPriceDisplay(display?.domesticShippingFee),
      tax: formatPriceDisplay(display?.dutiesAndTaxes),
      total: formatPriceDisplay(display?.totalAmount),
    },
  };
};

// 현재 위치·수량 기준 서버 예상 금액 (로그인 필요). 수량이 쿼리 키에 들어가 수량마다 다시 조회하고,
// 앞 수량의 늦은 응답은 그 수량 키에만 들어가 최신 수량 견적을 덮지 않는다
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
