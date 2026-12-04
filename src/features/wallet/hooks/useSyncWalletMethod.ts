import { useEffect } from "react";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import {
  useAutoConnectWallet,
  useCircleBalanceQuery,
  useCircleWalletQuery,
} from "@/features/web3/hooks/useCircleWallet";
import { unitsToDisplayNumber } from "@/features/web3/lib/usdcUnits";
import { useCircleSessionStore } from "@/features/web3/store/circleSessionStore";
import { isWeb3Enabled } from "@/shared/lib/env";

// 결제 수단 목록에 실제 지갑을 넣는다. 지갑 화면에 가지 않아도 결제 수단 · 탑승 · 결제 화면에서
// 이미 만든 지갑(잔액 포함)이 보이게 (있는 지갑은 PIN 없이 자동 연결)
export default function useSyncWalletMethod() {
  useAutoConnectWallet();
  const connected = useCircleSessionStore((state) => Boolean(state.userToken));
  const syncWallet = usePaymentMethodStore((state) => state.syncWallet);
  const { data: wallet } = useCircleWalletQuery();
  const { data: balance } = useCircleBalanceQuery();
  const address = wallet?.address;
  const amount = balance ? unitsToDisplayNumber(balance.amount) : 0;

  useEffect(() => {
    if (isWeb3Enabled && connected && address) syncWallet({ address, balance: amount });
  }, [connected, address, amount, syncWallet]);
}
