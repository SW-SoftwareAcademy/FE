import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { INITIAL_ACCOUNTS, type MockAccount } from "@/features/auth/api/authMock";
import { zustandStorage } from "@/shared/lib/storage";

interface AuthState {
  accounts: MockAccount[];
  failCount: number;
  lockedUntil?: number;
  addAccount: (account: MockAccount) => void;
  changePassword: (email: string, password: string) => void;
  recordFail: (lockCount: number, lockMinutes: number) => number;
  resetFail: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accounts: INITIAL_ACCOUNTS,
      failCount: 0,
      addAccount: (account) => set((state) => ({ accounts: [...state.accounts, account] })),
      changePassword: (email, password) =>
        set((state) => ({
          accounts: state.accounts.map((account) =>
            account.email === email ? { ...account, password } : account,
          ),
        })),
      recordFail: (lockCount, lockMinutes) => {
        const failCount = get().failCount + 1;
        const locked = failCount >= lockCount;
        set({
          failCount: locked ? 0 : failCount,
          lockedUntil: locked ? Date.now() + lockMinutes * 60 * 1000 : get().lockedUntil,
        });
        return locked ? lockCount : failCount;
      },
      resetFail: () => set({ failCount: 0, lockedUntil: undefined }),
    }),
    {
      name: "jogakbo-auth",
      storage: createJSONStorage(() => zustandStorage),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<AuthState>;
        const savedAccounts = saved.accounts ?? [];
        const savedEmails = new Set(savedAccounts.map(({ email }) => email));
        return {
          ...current,
          ...saved,
          accounts: [
            ...INITIAL_ACCOUNTS.filter(({ email }) => !savedEmails.has(email)),
            ...savedAccounts.map((account) => ({ ...account, role: account.role ?? "fan" })),
          ],
        };
      },
    },
  ),
);

export const findAccount = (email: string) =>
  useAuthStore
    .getState()
    .accounts.find((account) => account.email.toLowerCase() === email.trim().toLowerCase());
