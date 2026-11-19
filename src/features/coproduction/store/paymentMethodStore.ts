import { create } from "zustand";
import type { PaymentMethodId } from "@/features/coproduction/types";

interface PaymentMethodState {
  registeredIds: PaymentMethodId[];
  register: (id: PaymentMethodId) => void;
}

export const usePaymentMethodStore = create<PaymentMethodState>()((set) => ({
  registeredIds: ["card-4821", "usdc-wallet"],
  register: (id) =>
    set((state) =>
      state.registeredIds.includes(id) ? state : { registeredIds: [...state.registeredIds, id] },
    ),
}));
