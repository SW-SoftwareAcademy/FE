import { create } from "zustand";
import type { PaymentMethodId } from "@/features/coproduction/types";
import type { CountryCode } from "@/shared/constants/country";

export interface Boarding {
  boardingNumber: number;
  quantity: number;
  countryCode: CountryCode;
  paymentMethodId: PaymentMethodId;
  estimatedTotal: number;
  boardedAt: string;
}

export interface Waitlist {
  waitNumber: number;
  quantity: number;
  countryCode: CountryCode;
  paymentMethodId: PaymentMethodId;
  estimatedTotal: number;
  waitedAt: string;
}

export interface Payment {
  paymentMethodId: PaymentMethodId;
  amount: number;
  paidAt: string;
}

interface BoardingState {
  boardings: Record<string, Boarding | null>;
  waitlists: Record<string, Waitlist | null>;
  payments: Record<string, Payment>;
  board: (coproductionId: string, boarding: Boarding) => void;
  cancel: (coproductionId: string) => void;
  joinWaitlist: (coproductionId: string, waitlist: Waitlist) => void;
  leaveWaitlist: (coproductionId: string) => void;
  pay: (coproductionId: string, payment: Payment) => void;
}

export const useBoardingStore = create<BoardingState>()((set) => ({
  boardings: {},
  waitlists: {},
  payments: {},
  board: (coproductionId, boarding) =>
    set((state) => ({ boardings: { ...state.boardings, [coproductionId]: boarding } })),
  cancel: (coproductionId) =>
    set((state) => ({ boardings: { ...state.boardings, [coproductionId]: null } })),
  joinWaitlist: (coproductionId, waitlist) =>
    set((state) => ({ waitlists: { ...state.waitlists, [coproductionId]: waitlist } })),
  leaveWaitlist: (coproductionId) =>
    set((state) => ({ waitlists: { ...state.waitlists, [coproductionId]: null } })),
  pay: (coproductionId, payment) =>
    set((state) => ({ payments: { ...state.payments, [coproductionId]: payment } })),
}));
