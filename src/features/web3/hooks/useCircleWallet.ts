// Circle 지갑 훅: 지갑 로그인(이메일 OTP) · 지갑 만들기 · 내 지갑 · 잔액 · 거래 내역
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMe } from "@/shared/api/generated/member/member";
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

// 이메일 OTP 로그인 → (처음이면) 지갑 만들기 승인 → 지갑 조회까지 한 번에
export const useConnectCircleWallet = () => {
  const queryClient = useQueryClient();
  const setSession = useCircleSessionStore((state) => state.setSession);

  return useMutation({
    mutationFn: async () => {
      const me = await getMe();
      if (!me.email) throw new Error("회원 이메일을 찾지 못했어요");

      const deviceId = await circleSdk.deviceId();
      const otp = await walletApi.requestEmailOtp({ email: me.email, deviceId });
      const session = await circleSdk.verifyEmailOtp(otp);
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
