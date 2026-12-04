import { create } from "zustand";
import {
  CARD_ID,
  LIVE_CARD,
  NEW_WALLET,
  PAYMENT_METHODS,
} from "@/features/coproduction/api/paymentMethodMock";
import type { PaymentMethod, PaymentMethodId } from "@/features/coproduction/types";
import { tr } from "@/shared/i18n";
import { isWeb3Enabled } from "@/shared/lib/env";

// 실제 서버면 임시 카드 · 임시 USDC 지갑(42.50) 대신 '카드 결제' 한 줄로 시작하고,
// 지갑이 연결되면 syncWallet 으로 실제 지갑을 넣는다
const initialMethods = () => (isWeb3Enabled ? [LIVE_CARD] : PAYMENT_METHODS);
const initialDefaultCard = isWeb3Enabled ? LIVE_CARD.id : CARD_ID;

export interface NewCard {
  last4: string;
  brand: string;
  expiryLabel: string;
}

interface PaymentMethodState {
  methods: PaymentMethod[];
  defaultCardId?: PaymentMethodId;
  addCard: (card: NewCard) => PaymentMethod;
  removeCard: (id: PaymentMethodId) => void;
  setDefaultCard: (id: PaymentMethodId) => void;
  createWallet: () => void;
  keepOnly: (kinds: PaymentMethod["kind"][]) => void;
  adjustWallet: (delta: number) => void;
  // 실제 지갑(Circle) 주소 · 잔액을 결제 수단에 반영 (잔액은 표시용 숫자)
  syncWallet: (wallet: { address: string; balance: number }) => void;
  // 로그아웃 때 처음 상태로
  reset: () => void;
}

export const usePaymentMethodStore = create<PaymentMethodState>()((set, get) => ({
  methods: initialMethods(),
  defaultCardId: initialDefaultCard,
  reset: () => set({ methods: initialMethods(), defaultCardId: initialDefaultCard }),
  addCard: ({ last4, brand, expiryLabel }) => {
    const card: PaymentMethod = {
      id: `card-${last4}-${get().methods.length}`,
      kind: "card",
      label: tr("카드 •••• {{last4}}", { last4 }),
      brand,
      expiryLabel,
    };
    set((state) => ({
      methods: [
        ...state.methods.filter(({ kind }) => kind === "card"),
        card,
        ...state.methods.filter(({ kind }) => kind !== "card"),
      ],
      defaultCardId: state.defaultCardId ?? card.id,
    }));
    return card;
  },
  removeCard: (id) =>
    set((state) => {
      const methods = state.methods.filter((method) => method.id !== id);
      const nextDefault =
        state.defaultCardId === id
          ? methods.find(({ kind }) => kind === "card")?.id
          : state.defaultCardId;
      return { methods, defaultCardId: nextDefault };
    }),
  setDefaultCard: (id) => set({ defaultCardId: id }),
  createWallet: () =>
    set((state) =>
      state.methods.some(({ kind }) => kind === "usdc")
        ? state
        : { methods: [...state.methods, NEW_WALLET] },
    ),
  adjustWallet: (delta) =>
    set((state) => ({
      methods: state.methods.map((method) => {
        if (method.kind !== "usdc") return method;
        const balance = Math.round(((method.balance ?? 0) + delta) * 100) / 100;
        return { ...method, balance, balanceLabel: `${balance.toFixed(2)} USDC` };
      }),
    })),
  syncWallet: ({ address, balance }) =>
    set((state) => {
      const synced = {
        ...NEW_WALLET,
        address: `${address.slice(0, 6)}…${address.slice(-4)}`,
        balance,
        balanceLabel: `${balance.toFixed(2)} USDC`,
      };
      const hasWallet = state.methods.some(({ kind }) => kind === "usdc");
      return {
        methods: hasWallet
          ? state.methods.map((method) =>
              method.kind === "usdc" ? { ...method, ...synced, id: method.id } : method,
            )
          : [...state.methods, synced],
      };
    }),
  keepOnly: (kinds) =>
    set((state) => {
      const methods = state.methods.filter(({ kind }) => kinds.includes(kind));
      return {
        methods,
        defaultCardId: methods.find(({ kind }) => kind === "card")?.id,
      };
    }),
}));

export const findPaymentMethod = (id?: PaymentMethodId) =>
  id
    ? (usePaymentMethodStore.getState().methods.find((method) => method.id === id) ??
      PAYMENT_METHODS.find((method) => method.id === id))
    : undefined;
