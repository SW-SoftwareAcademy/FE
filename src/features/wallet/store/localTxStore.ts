// 실제 지갑 거래 기록 (임시): 서버 거래 내역 API 가 새 지갑에서 실패해(백엔드 확인 중)
// 이 기기에서 본 잔액 변화로 기록을 만든다. 늘면 '충전', 줄면 '결제(안전결제 예치)'.
// 처음 본 잔액이 0 보다 크면 그만큼을 충전으로 남긴다. 지갑 주소별로 저장한다.
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  type WalletLedger,
  cleanLedgerTitles,
  nextLedger,
} from "@/features/wallet/lib/balanceLedger";
import { zustandStorage } from "@/shared/lib/storage";

interface LocalTxState {
  ledgers: Record<string, WalletLedger>;
  observe: (address: string, balance: number, now?: Date) => void;
}

export const useLocalTxStore = create<LocalTxState>()(
  persist(
    (set) => ({
      ledgers: {},
      observe: (address, balance, now = new Date()) =>
        set((state) => {
          const key = address.toLowerCase();
          const ledger = state.ledgers[key];
          const next = nextLedger(ledger, balance, now);
          if (ledger && next.txs === ledger.txs && ledger.lastBalance === next.lastBalance) {
            return state;
          }
          return { ledgers: { ...state.ledgers, [key]: next } };
        }),
    }),
    {
      name: "jogakbo-wallet-local-txs",
      storage: createJSONStorage(() => zustandStorage),
      version: 1,
      // v0: 제목에 종류가 겹쳐 저장됨 → 떼고 불러온다
      migrate: (persisted, version) => {
        const state = persisted as Pick<LocalTxState, "ledgers">;
        if (version >= 1 || !state?.ledgers) return state as LocalTxState;
        const ledgers = Object.fromEntries(
          Object.entries(state.ledgers).map(([key, ledger]) => [key, cleanLedgerTitles(ledger)]),
        );
        return { ...state, ledgers } as LocalTxState;
      },
    },
  ),
);
