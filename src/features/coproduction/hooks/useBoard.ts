import { useBoardingStore } from "@/features/coproduction/store/boardingStore";
import type { PaymentMethod } from "@/features/coproduction/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { useBoardProject } from "@/shared/api/generated/boarding/boarding";
import type { BoardingResponse } from "@/shared/api/generated/model";
import { invalidateApi } from "@/shared/api/queryClient";
import { useToastStore } from "@/shared/stores/toastStore";

interface BoardInput {
  coproductionId: string;
  quantity: number;
  methodKind: PaymentMethod["kind"];
}

// 탑승하기 (결제가 열린 뒤에는 서버가 대기 순번으로 받는다)
export default function useBoard(onBoarded: (result: BoardingResponse) => void) {
  const save = useBoardingStore((state) => state.save);
  const mutation = useBoardProject({
    mutation: {
      onSuccess: (result) => {
        save(result);
        invalidateApi("/api/v1/participations", "/api/v1/projects");
        onBoarded(result);
      },
      onError: (error) =>
        useToastStore
          .getState()
          .show(getApiErrorMessage(error, "탑승하지 못했어요. 잠시 뒤 다시 시도해 주세요")),
    },
  });

  const board = ({ coproductionId, quantity, methodKind }: BoardInput) => {
    const projectId = Number(coproductionId);
    if (mutation.isPending) return;
    if (!Number.isInteger(projectId)) {
      useToastStore.getState().show("공동제작 정보를 불러오지 못했어요");
      return;
    }
    mutation.mutate({
      projectId,
      data: { quantity, paymentMethodType: methodKind === "usdc" ? "USDC" : "CARD" },
    });
  };

  return { board, isPending: mutation.isPending };
}
