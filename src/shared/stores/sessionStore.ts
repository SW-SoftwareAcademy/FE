import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { tokenStorage, zustandStorage } from "@/shared/lib/storage";

export type SessionMode = "fan" | "artist";

export interface SessionUser {
  memberId: number;
  email: string;
  nickname: string;
  provider: "email" | "google";
  role: "fan" | "artist";
  // none: 작가 신청 이력 없음 (가입만 하고 신청서를 안 보냄)
  artistReview?: "none" | "pending" | "approved" | "rejected";
}

interface SessionState {
  isLoggedIn: boolean;
  user?: SessionUser;
  mode: SessionMode;
  signIn: (user: SessionUser) => void;
  setLoggedIn: (isLoggedIn: boolean) => void;
  setMode: (mode: SessionMode) => void;
}

const LOGGED_OUT = { isLoggedIn: false, user: undefined, mode: "fan" } as const;

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      mode: "fan",
      // 승인된 작가는 로그인하면 바로 작가 모드(작가 홈)로 시작한다
      signIn: (user) =>
        set({ isLoggedIn: true, user, mode: isApprovedArtist(user) ? "artist" : "fan" }),
      setLoggedIn: (isLoggedIn) => {
        // 로그아웃이면 토큰도 함께 지운다
        if (!isLoggedIn) tokenStorage.clear();
        set(isLoggedIn ? { isLoggedIn } : LOGGED_OUT);
      },
      setMode: (mode) => set({ mode }),
    }),
    {
      name: "jogakbo-session",
      storage: createJSONStorage(() => zustandStorage),
      // 앱 시작 시 저장된 세션과 토큰이 어긋나면 로그아웃 상태로 맞춘다
      merge: (persisted, current) => {
        const saved = { ...current, ...(persisted as Partial<SessionState> | undefined) };
        const hasTokens = Boolean(tokenStorage.getRefreshToken());
        if (saved.isLoggedIn && saved.user?.memberId !== undefined && hasTokens) return saved;

        if (hasTokens) tokenStorage.clear();
        return { ...saved, ...LOGGED_OUT };
      },
    },
  ),
);

export const isApprovedArtist = (user?: SessionUser) =>
  user?.role === "artist" && user.artistReview === "approved";
