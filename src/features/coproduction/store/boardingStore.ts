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

interface BoardingState {
  boardings: Record<string, Boarding | null>;
  waitlists: Record<string, Waitlist | null>;
  board: (coproductionId: string, boarding: Boarding) => void;
  cancel: (coproductionId: string) => void;
  joinWaitlist: (coproductionId: string, waitlist: Waitlist) => void;
  leaveWaitlist: (coproductionId: string) => void;
}

export const useBoardingStore = create<BoardingState>()((set) => ({
  boardings: {},
  waitlists: {},
  board: (coproductionId, boarding) =>
    set((state) => ({ boardings: { ...state.boardings, [coproductionId]: boarding } })),
  cancel: (coproductionId) =>
    set((state) => ({ boardings: { ...state.boardings, [coproductionId]: null } })),
  joinWaitlist: (coproductionId, waitlist) =>
    set((state) => ({ waitlists: { ...state.waitlists, [coproductionId]: waitlist } })),
  leaveWaitlist: (coproductionId) =>
    set((state) => ({ waitlists: { ...state.waitlists, [coproductionId]: null } })),
}));
