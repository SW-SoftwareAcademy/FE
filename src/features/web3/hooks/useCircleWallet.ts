// Circle 지갑 훅: 지갑 로그인(PIN 방식) · 지갑 만들기 · 내 지갑 · 잔액 · 거래 내역
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toApiError } from "@/shared/api/apiError";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { STALE_TIME } from "@/shared/api/queryClient";
import { isWeb3Enabled } from "@/shared/lib/env";
import { type CircleWalletInfo, walletApi } from "@/features/web3/api/walletApi";
import { circleSdk } from "@/features/web3/lib/circleSdk";
import { waitForWallet } from "@/features/web3/lib/waitForWallet";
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
    // onCreating: PIN 설정이 끝나 Circle 이 지갑을 만드는 동안(몇 초) 화면에 '만들고 있어요'를 띄우게 알린다
    mutationFn: async (options?: { onCreating?: () => void }) => {
      const session = await walletApi.session();
      setSession(session);

      const init = await walletApi.initialize();
      if (!init.alreadyInitialized && init.challengeId) {
        await circleSdk.execute(session, [init.challengeId]);
        options?.onCreating?.();
        // Circle 은 PIN 설정이 끝난 뒤 지갑을 비동기로 만든다 → 바로 조회하면 404 라 잠깐씩 다시 본다
        return waitForWallet(walletApi.me);
      }
      return walletApi.me();
    },
    onSuccess: (wallet) => {
      queryClient.setQueryData(web3Keys.wallet(), wallet);
      void queryClient.invalidateQueries({ queryKey: web3Keys.all });
    },
  });
};

// 이미 만든 지갑은 PIN 없이 다시 연결한다 (지갑 로그인 정보는 메모리에만 있어 앱을 다시 켜거나 계정을 바꾸면 비어 있다).
// 지갑이 없으면(404) 연결 정보를 비워 '지갑 만들기'를 보여 준다. 로그인한 회원마다 한 번만 시도한다
const autoConnect = async (memberId: number, onWallet: (wallet: CircleWalletInfo) => void) => {
  const store = useCircleSessionStore;
  if (store.getState().autoConnectMemberId === memberId) return;
  store.setState({ autoConnectMemberId: memberId, checking: true });
  try {
    store.getState().setSession(await walletApi.session());
    onWallet(await walletApi.me());
  } catch (error) {
    // 지갑 없음이든 일시 오류든 연결은 비워 둔다. 일시 오류면 다음에 다시 시도한다
    store.getState().clear();
    if (toApiError(error).status !== 404) store.setState({ autoConnectMemberId: undefined });
  } finally {
    store.setState({ checking: false });
  }
};

export const useAutoConnectWallet = () => {
  const queryClient = useQueryClient();
  const memberId = useSessionStore((state) =>
    state.isLoggedIn ? state.user?.memberId : undefined,
  );
  const connected = useCircleSessionStore((state) => Boolean(state.userToken));
  const checking = useCircleSessionStore((state) => state.checking);

  useEffect(() => {
    if (!isWeb3Enabled || memberId === undefined || connected) return;
    void autoConnect(memberId, (wallet) => queryClient.setQueryData(web3Keys.wallet(), wallet));
  }, [memberId, connected, queryClient]);

  return { checking };
};
