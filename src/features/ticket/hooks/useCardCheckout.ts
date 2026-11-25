import {
  getGetParticipationPaymentQueryOptions,
  getGetParticipationQueryOptions,
} from "@/shared/api/generated/boat-ticket/boat-ticket";
import {
  useCompletePayment,
  usePreparePayment,
} from "@/shared/api/generated/card-payment/card-payment";
import type { CardCheckout, TicketPaymentDetailsCheckoutState } from "@/shared/api/generated/model";
import { invalidateApi, queryClient } from "@/shared/api/queryClient";

export type { CardCheckout };

export type CheckoutState = TicketPaymentDetailsCheckoutState;

// 완료 확인 응답 (생성 타입 Result 는 이름이 겹친 다른 스키마라 Notion·Swagger 예시 기준으로 읽는다)
// paymentStatus 는 결제 정보의 checkoutState 와 같은 상태 체계
interface CompletedPayment {
  paymentId?: number;
  participationId?: number;
  paymentStatus?: CheckoutState;
  paidAt?: string | null;
}

export interface CheckoutResult {
  state?: CheckoutState;
  // 마지막 결제라 배가 출항했는지
  launched: boolean;
  projectId?: number;
}

// 카드 결제: 결제창 준비 → 포트원 결제창 → 완료 확인
export default function useCardCheckout(participationId: number) {
  const prepare = usePreparePayment();
  const complete = useCompletePayment();

  const start = (): Promise<CardCheckout> => prepare.mutateAsync({ participationId });

  // 완료 확인 응답의 paymentStatus 로 결과를 정하고, 없으면 결제 정보(checkoutState)를 다시 읽는다
  const finish = async (paymentId: number): Promise<CheckoutResult> => {
    const completed = (await complete.mutateAsync({ paymentId })) as unknown as
      CompletedPayment | undefined;
    await invalidateApi("/api/v1/participations", "/api/v1/projects");

    // 위에서 무효화했으니 캐시가 오래됐으면 다시 받아 온다
    const state =
      completed?.paymentStatus ??
      (await queryClient.fetchQuery(getGetParticipationPaymentQueryOptions(participationId)))
        ?.checkoutState;
    if (state !== "PAID") return { state, launched: false };

    const ticket = await queryClient.fetchQuery(getGetParticipationQueryOptions(participationId));
    const progress = ticket?.paymentProgress;
    const launched =
      progress?.participantCount !== undefined &&
      (progress.paidCount ?? 0) >= progress.participantCount;

    return { state: "PAID", launched, projectId: ticket?.project?.projectId };
  };

  return {
    start,
    finish,
    isPending: prepare.isPending || complete.isPending,
  };
}
