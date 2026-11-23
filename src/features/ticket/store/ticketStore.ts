import { create } from "zustand";

interface TicketState {
  receivedAt: Record<string, string>;
  markReceived: (ticketId: string) => void;
}

export const useTicketStore = create<TicketState>()((set) => ({
  receivedAt: {},
  markReceived: (ticketId) =>
    set((state) => ({
      receivedAt: { ...state.receivedAt, [ticketId]: new Date().toISOString() },
    })),
}));
