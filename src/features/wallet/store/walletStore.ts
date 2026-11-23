import { create } from "zustand";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import { WALLET_TXS } from "@/features/wallet/api/walletMock";
import type { WalletTx } from "@/features/wallet/types";

interface WalletState {
  txs: WalletTx[];
  record: (tx: Omit<WalletTx, "id" | "createdAt">) => void;
  reset: () => void;
}

export const useWalletStore = create<WalletState>()((set) => ({
  txs: WALLET_TXS,
  reset: () => set({ txs: [] }),
  record: (tx) => {
    usePaymentMethodStore.getState().adjustWallet(tx.amount);
    set((state) => ({
      txs: [
        { ...tx, id: `tx-${state.txs.length + 1}`, createdAt: new Date().toISOString() },
        ...state.txs,
      ],
    }));
  },
}));
