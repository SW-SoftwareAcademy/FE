import { create } from "zustand";
import { useSessionStore } from "@/shared/stores/sessionStore";

interface LoginGateState {
  title?: string;
  open: (title: string) => void;
  close: () => void;
}

export const useLoginGateStore = create<LoginGateState>()((set) => ({
  open: (title) => set({ title }),
  close: () => set({ title: undefined }),
}));

export const requireLogin = (title = "로그인하고 이용해요") => {
  if (useSessionStore.getState().isLoggedIn) return true;
  useLoginGateStore.getState().open(title);
  return false;
};
