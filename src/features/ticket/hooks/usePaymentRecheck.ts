import useCardCheckout from "@/features/ticket/hooks/useCardCheckout";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { invalidateApi } from "@/shared/api/queryClient";
import { useToastStore } from "@/shared/stores/toastStore";

const RESULT_TOAST: Record<string, string> = {
  PAID: "결제했어요",
  WAITING: "카드 승인을 확인하고 있어요 · 잠시 뒤 다시 확인해 주세요",
  REVIEW_REQUIRED: "결제 확인이 필요해요 · 확인되면 알려드릴게요",
  FAILED: "카드 결제가 안 됐어요 · 다시 시도해 주세요",
  EXPIRED: "결제 기한이 지났어요",
};

// 승인 확인 중인 카드 결제를 다시 확인한다. 새 주문을 만들지 않고 기존 결제의 완료 확인만 다시 요청한다
export default function usePaymentRecheck(participationId: number) {
  const { finish, isPending } = useCardCheckout(participationId);
  const toast = (message: string) => useToastStore.getState().show(message);

  const recheck = async (paymentId?: number) => {
    if (isPending) return;
    // 결제 ID 가 없으면 결제 정보만 다시 읽는다
    if (paymentId === undefined) {
      await invalidateApi("/api/v1/participations");
      return;
    }
    try {
      const { state } = await finish(paymentId);
      toast((state && RESULT_TOAST[state]) ?? "결제 상태를 확인하지 못했어요");
    } catch (error) {
      toast(getApiErrorMessage(error, "결제 결과를 확인하지 못했어요. 잠시 뒤 다시 확인해 주세요"));
    }
  };

  return { recheck, isPending };
}
