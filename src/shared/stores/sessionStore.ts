import { create } from "zustand";

interface SessionState {
  isLoggedIn: boolean;
  setLoggedIn: (isLoggedIn: boolean) => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  isLoggedIn: true,
  setLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
}));
