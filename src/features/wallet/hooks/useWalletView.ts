// 지갑 화면 데이터: Web3 설정(EXPO_PUBLIC_WEB3_API_BASE_URL · EXPO_PUBLIC_CIRCLE_APP_ID)이 있으면 실제 지갑
// (Circle · Base Sepolia 테스트넷)을, 없으면 기존 mock 을 쓴다. 실제 지갑은 이메일 인증으로 로그인해야 보인다.
import { useEffect, useMemo } from "react";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import { useCircleBalanceQuery, useCircleWalletQuery } from "@/features/web3/hooks/useCircleWallet";
import { unitsToDisplayNumber } from "@/features/web3/lib/usdcUnits";
import { useCircleSessionStore } from "@/features/web3/store/circleSessionStore";
import { useLocalTxStore } from "@/features/wallet/store/localTxStore";
import { useWalletStore } from "@/features/wallet/store/walletStore";
import type { WalletTx } from "@/features/wallet/types";
import { isWeb3Enabled } from "@/shared/lib/env";

export default function useWalletView() {
  const connected = useCircleSessionStore((state) => Boolean(state.userToken));
  const live = isWeb3Enabled;

  const mockWallet = usePaymentMethodStore((state) =>
    state.methods.find((method) => method.kind === "usdc"),
  );
  const syncWallet = usePaymentMethodStore((state) => state.syncWallet);
  const mockTxs = useWalletStore((state) => state.txs);

  const walletQuery = useCircleWalletQuery();
  const balanceQuery = useCircleBalanceQuery();

  const balance = balanceQuery.data ? unitsToDisplayNumber(balanceQuery.data.amount) : 0;
  const address = walletQuery.data?.address;

  // 결제 수단 · 결제 화면도 같은 지갑을 보도록 반영
  useEffect(() => {
    if (live && connected && address) syncWallet({ address, balance });
  }, [live, connected, address, balance, syncWallet]);

  // 서버 거래 내역 API 가 새 지갑에서 실패해(백엔드 확인 중) 이 기기에서 본 잔액 변화로 기록을 만든다
  const observe = useLocalTxStore((state) => state.observe);
  const ledger = useLocalTxStore((state) =>
    address ? state.ledgers[address.toLowerCase()] : undefined,
  );
  useEffect(() => {
    if (live && connected && address && balanceQuery.data) observe(address, balance);
  }, [live, connected, address, balance, balanceQuery.data, observe]);
  const liveTxs = useMemo(() => ledger?.txs ?? [], [ledger]);
  // 서버 거래 내역(useCircleTransactionsQuery · toWalletTx)은 백엔드 수정 뒤 다시 연결한다

  if (!live) {
    return {
      live: false as const,
      hasWallet: Boolean(mockWallet),
      address: mockWallet?.address,
      balance: mockWallet?.balance ?? 0,
      gasEmpty: false,
      txs: mockTxs,
      loading: false,
      error: null,
      refetch: () => undefined,
    };
  }

  return {
    live: true as const,
    hasWallet: connected && Boolean(address),
    address,
    balance,
    // EOA 지갑이라 테스트 ETH(가스비)가 없으면 결제 거래를 보낼 수 없다
    gasEmpty: balanceQuery.data ? balanceQuery.data.gasAmount === "0" : false,
    txs: liveTxs,
    loading: connected && (walletQuery.isPending || balanceQuery.isPending),
    error: walletQuery.error ?? balanceQuery.error,
    refetch: () => {
      void walletQuery.refetch();
      void balanceQuery.refetch();
    },
  };
}
