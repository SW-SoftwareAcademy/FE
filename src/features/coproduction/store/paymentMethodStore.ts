import { create } from "zustand";
import {
  CARD_ID,
  NEW_WALLET,
  PAYMENT_METHODS,
} from "@/features/coproduction/api/paymentMethodMock";
import type { PaymentMethod, PaymentMethodId } from "@/features/coproduction/types";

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
}

export const usePaymentMethodStore = create<PaymentMethodState>()((set, get) => ({
  methods: PAYMENT_METHODS,
  defaultCardId: CARD_ID,
  addCard: ({ last4, brand, expiryLabel }) => {
    const card: PaymentMethod = {
      id: `card-${last4}-${get().methods.length}`,
      kind: "card",
      label: `카드 •••• ${last4}`,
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
