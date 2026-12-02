// Circle 지갑 훅: 지갑 로그인(PIN 방식) · 지갑 만들기 · 내 지갑 · 잔액 · 거래 내역
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { STALE_TIME } from "@/shared/api/queryClient";
import { isWeb3Enabled } from "@/shared/lib/env";
import { walletApi } from "@/features/web3/api/walletApi";
import { circleSdk } from "@/features/web3/lib/circleSdk";
import { useCircleSessionStore } from "@/features/web3/store/circleSessionStore";

export const web3Keys = {
  all: ["web3"] as const,
  wallet: () => [...web3Keys.all, "wallet"] as const,
  balance: () => [...web3Keys.all, "balance"] as const,
  transactions: () => [...web3Keys.all, "transactions"] as const,
};

// 지갑 로그인이 되어 있어야 조회한다
const useSessionReady = () => useCircleSessionStore((state) => Boolean(state.userToken));

export const useCircleWalletQuery = () => {
  const ready = useSessionReady();
  return useQuery({
    queryKey: web3Keys.wallet(),
    queryFn: walletApi.me,
    enabled: isWeb3Enabled && ready,
    staleTime: STALE_TIME.long,
  });
};

export const useCircleBalanceQuery = () => {
  const ready = useSessionReady();
  return useQuery({
    queryKey: web3Keys.balance(),
    queryFn: walletApi.balance,
    enabled: isWeb3Enabled && ready,
    staleTime: STALE_TIME.short,
  });
};

export const useCircleTransactionsQuery = () => {
  const ready = useSessionReady();
  return useQuery({
    queryKey: web3Keys.transactions(),
    queryFn: () => walletApi.transactions({ page: 0, size: 50 }),
    enabled: isWeb3Enabled && ready,
    staleTime: STALE_TIME.short,
  });
};

// 지갑 로그인(조각보 로그인 회원 → Circle 토큰) → (처음이면) PIN 설정 · 지갑 만들기 → 지갑 조회까지 한 번에.
// 조각보 로그인이 이미 본인 확인이라 이메일 인증을 한 번 더 하지 않는다 (Circle PIN 방식)
export const useConnectCircleWallet = () => {
  const queryClient = useQueryClient();
  const setSession = useCircleSessionStore((state) => state.setSession);

  return useMutation({
    mutationFn: async () => {
      const session = await walletApi.session();
      setSession(session);

      const init = await walletApi.initialize();
      if (!init.alreadyInitialized && init.challengeId) {
        await circleSdk.execute(session, [init.challengeId]);
      }
      return walletApi.me();
    },
    onSuccess: (wallet) => {
      queryClient.setQueryData(web3Keys.wallet(), wallet);
      void queryClient.invalidateQueries({ queryKey: web3Keys.all });
    },
  });
};
