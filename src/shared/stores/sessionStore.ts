import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "@/shared/lib/storage";

export interface SessionUser {
  email: string;
  nickname: string;
  provider: "email" | "google";
}

interface SessionState {
  isLoggedIn: boolean;
  user?: SessionUser;
  signIn: (user: SessionUser) => void;
  setLoggedIn: (isLoggedIn: boolean) => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      signIn: (user) => set({ isLoggedIn: true, user }),
      setLoggedIn: (isLoggedIn) =>
        set((state) => ({ isLoggedIn, user: isLoggedIn ? state.user : undefined })),
    }),
    { name: "jogakbo-session", storage: createJSONStorage(() => zustandStorage) },
  ),
);
