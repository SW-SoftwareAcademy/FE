// 안전결제 훅: 체인 상태 조회 · 결제(예치) · 환불받기 · 구매확정 · 문제 신고
// 서버가 만든 챌린지를 구매자가 Circle SDK 로 직접 승인하고, 완료는 체인 이벤트로 확인한다.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isWeb3Enabled } from "@/shared/lib/env";
import {
  type DemoOperation,
  type DisputePhoto,
  escrowApi,
  type EscrowStatus,
} from "@/features/web3/api/escrowApi";
import { web3Keys } from "@/features/web3/hooks/useCircleWallet";
import { CircleSdkError, circleSdk } from "@/features/web3/lib/circleSdk";
import { refreshParticipations, watchEscrowPaid } from "@/features/web3/lib/watchEscrowPaid";
import { useCircleSessionStore } from "@/features/web3/store/circleSessionStore";

const escrowKey = (participationId: number) =>
  [...web3Keys.all, "escrow", participationId] as const;

// 처리 중(체인 확인 대기)일 때만 자주 다시 확인한다
const PENDING_POLL_MS = 5000;

const requireSession = () => {
  const { userToken, encryptionKey } = useCircleSessionStore.getState();
  if (!userToken || !encryptionKey) {
    throw new CircleSdkError("session", "지갑 로그인이 필요해요");
  }
  return { userToken, encryptionKey };
};

export const useEscrowStatusQuery = (participationId?: number) => {
  const ready = useCircleSessionStore((state) => Boolean(state.userToken));
  return useQuery({
    queryKey: escrowKey(participationId ?? 0),
    queryFn: () => escrowApi.status(participationId!),
    enabled: isWeb3Enabled && ready && participationId !== undefined,
    refetchInterval: (query) =>
      (query.state.data as EscrowStatus | undefined)?.pending ? PENDING_POLL_MS : false,
  });
};

const useAfterChain = (participationId: number) => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: escrowKey(participationId) });
    void queryClient.invalidateQueries({ queryKey: web3Keys.balance() });
    void queryClient.invalidateQueries({ queryKey: web3Keys.transactions() });
  };
};

// USDC 안전결제: 서버가 금액 · 기한으로 주문을 등록하고 approve · deposit 챌린지를 주면 구매자가 승인
export const usePayWithEscrow = (participationId: number) => {
  const after = useAfterChain(participationId);
  return useMutation({
    mutationFn: async () => {
      const session = requireSession();
      const request = await escrowApi.paymentRequest(participationId);
      await circleSdk.execute(session, request.challengeIds);
      return request;
    },
    // 뱃표 목록 · 결제 대기 배너 · 마이 요약도 다시 읽고, 서버가 결제 완료로 바꿀 때까지 지켜본다
    onSuccess: () => {
      void refreshParticipations();
      watchEscrowPaid(participationId);
    },
    onSettled: after,
  });
};

export type BuyerAction = "refund" | "receipt";

export const useEscrowAction = (participationId: number) => {
  const after = useAfterChain(participationId);
  return useMutation({
    mutationFn: async (action: BuyerAction) => {
      const session = requireSession();
      const { challengeId } =
        action === "refund"
          ? await escrowApi.refundRequest(participationId)
          : await escrowApi.receiptConfirmation(participationId);
      await circleSdk.execute(session, [challengeId]);
    },
    onSettled: after,
  });
};

export const useOpenDispute = (participationId: number) => {
  const after = useAfterChain(participationId);
  return useMutation({
    mutationFn: async (input: { description: string; photos: DisputePhoto[] }) => {
      const session = requireSession();
      const { challengeId } = await escrowApi.dispute(participationId, input);
      await circleSdk.execute(session, [challengeId]);
    },
    onSettled: after,
  });
};

// 시연 버튼: 서버 운영 지갑이 기록하고 확정까지 기다린다. 확인 블록이 지나면 상태가 바뀌어 한 번 더 확인
const DEMO_RECHECK_MS = 6000;

export const useDemoOperate = (participationId: number) => {
  const after = useAfterChain(participationId);
  return useMutation({
    mutationFn: (operation: DemoOperation) => escrowApi.demoOperate(participationId, operation),
    onSettled: () => {
      after();
      setTimeout(after, DEMO_RECHECK_MS);
    },
  });
};
