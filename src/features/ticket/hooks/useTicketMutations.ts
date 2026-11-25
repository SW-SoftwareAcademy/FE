import {
  useCancelParticipation,
  useConfirmReceipt,
} from "@/shared/api/generated/boat-ticket/boat-ticket";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { invalidateApi } from "@/shared/api/queryClient";
import { useToastStore } from "@/shared/stores/toastStore";

const showError = (error: unknown, fallback: string) =>
  useToastStore.getState().show(getApiErrorMessage(error, fallback));

// 탑승·대기 취소 (결제 전만 가능)
export function useCancelTicket() {
  return useCancelParticipation({
    mutation: {
      onSuccess: () => invalidateApi("/api/v1/participations", "/api/v1/projects"),
      onError: (error) => showError(error, "취소하지 못했어요. 잠시 뒤 다시 시도해 주세요"),
    },
  });
}

// 수령 확인
export function useReceiveTicket() {
  return useConfirmReceipt({
    mutation: {
      onSuccess: () => invalidateApi("/api/v1/participations"),
      onError: (error) => showError(error, "수령 확인을 하지 못했어요. 잠시 뒤 다시 시도해 주세요"),
    },
  });
}
