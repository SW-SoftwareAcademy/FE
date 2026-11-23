import {
  type AuthProvider,
  MOCK_CODE,
  NETWORK_ERROR_EMAIL,
  NETWORK_ERROR_NICKNAME,
  TAKEN_NICKNAMES,
} from "@/features/auth/api/authMock";
import { LOGIN_LOCK_COUNT, LOGIN_LOCK_MINUTES } from "@/features/auth/constants";
import { findAccount, useAuthStore } from "@/features/auth/store/authStore";
import { delay } from "@/shared/lib/mock";
import type { SessionUser } from "@/shared/stores/sessionStore";

export type LoginResult =
  | { ok: true; user: SessionUser }
  | { ok: false; reason: "wrong" | "locked" | "network" | "google" };

const isNetworkDown = (email: string) => email.trim().toLowerCase() === NETWORK_ERROR_EMAIL;

export const login = async (email: string, password: string): Promise<LoginResult> => {
  await delay(700);
  const store = useAuthStore.getState();

  if (store.lockedUntil && store.lockedUntil > Date.now()) return { ok: false, reason: "locked" };
  if (isNetworkDown(email)) return { ok: false, reason: "network" };

  const account = findAccount(email);
  if (account?.provider === "google") return { ok: false, reason: "google" };
  if (!account || account.password !== password) {
    const count = store.recordFail(LOGIN_LOCK_COUNT, LOGIN_LOCK_MINUTES);
    return { ok: false, reason: count >= LOGIN_LOCK_COUNT ? "locked" : "wrong" };
  }

  store.resetFail();
  return {
    ok: true,
    user: { email: account.email, nickname: account.nickname, provider: account.provider },
  };
};

export type ResetMailResult = "sent" | "notFound" | "google" | "network";

export const sendResetMail = async (email: string): Promise<ResetMailResult> => {
  await delay(600);
  if (isNetworkDown(email)) return "network";
  const account = findAccount(email);
  if (!account) return "notFound";
  return account.provider === "google" ? "google" : "sent";
};

export const resetPassword = async (email: string, password: string) => {
  await delay(600);
  useAuthStore.getState().changePassword(email, password);
};

export const checkNickname = async (nickname: string) => {
  await delay(500);
  if (nickname.trim() === NETWORK_ERROR_NICKNAME) return "network";
  const taken = [
    ...TAKEN_NICKNAMES,
    ...useAuthStore.getState().accounts.map((account) => account.nickname),
  ];
  return taken.includes(nickname.trim()) ? "taken" : "available";
};

export type CodeRequestResult = "sent" | "taken" | "network";

export const requestEmailCode = async (email: string): Promise<CodeRequestResult> => {
  await delay(600);
  if (isNetworkDown(email)) return "network";
  return findAccount(email) ? "taken" : "sent";
};

export const verifyEmailCode = async (code: string) => {
  await delay(400);
  return code === MOCK_CODE;
};

export interface SignupInput {
  email: string;
  password?: string;
  provider: AuthProvider;
  nickname: string;
}

export type SignupResult =
  { ok: true; user: SessionUser } | { ok: false; reason: "taken" | "failed" };

export const signup = async (input: SignupInput, simulateFail = false): Promise<SignupResult> => {
  await delay(800);
  if (simulateFail) return { ok: false, reason: "failed" };
  if (findAccount(input.email)) return { ok: false, reason: "taken" };

  useAuthStore.getState().addAccount({ ...input, email: input.email.trim() });
  return {
    ok: true,
    user: { email: input.email.trim(), nickname: input.nickname.trim(), provider: input.provider },
  };
};

export type GoogleResult =
  | { ok: true; user: SessionUser }
  | { ok: false; reason: "new"; email: string }
  | { ok: false; reason: "failed" };

export const signInWithGoogle = async (email?: string): Promise<GoogleResult> => {
  await delay(1000);
  if (!email) return { ok: false, reason: "failed" };

  const account = findAccount(email);
  if (!account) return { ok: false, reason: "new", email };
  return {
    ok: true,
    user: { email: account.email, nickname: account.nickname, provider: account.provider },
  };
};
