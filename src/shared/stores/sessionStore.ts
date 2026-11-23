import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "@/shared/lib/storage";

export type SessionMode = "fan" | "artist";

export interface SessionUser {
  email: string;
  nickname: string;
  provider: "email" | "google";
  role: "fan" | "artist";
  artistReview?: "pending" | "approved";
}

interface SessionState {
  isLoggedIn: boolean;
  user?: SessionUser;
  mode: SessionMode;
  signIn: (user: SessionUser) => void;
  setLoggedIn: (isLoggedIn: boolean) => void;
  setMode: (mode: SessionMode) => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      mode: "fan",
      signIn: (user) => set({ isLoggedIn: true, user, mode: "fan" }),
      setLoggedIn: (isLoggedIn) =>
        set((state) => ({
          isLoggedIn,
          user: isLoggedIn ? state.user : undefined,
          mode: isLoggedIn ? state.mode : "fan",
        })),
      setMode: (mode) => set({ mode }),
    }),
    { name: "jogakbo-session", storage: createJSONStorage(() => zustandStorage) },
  ),
);

export const isApprovedArtist = (user?: SessionUser) =>
  user?.role === "artist" && user.artistReview === "approved";
