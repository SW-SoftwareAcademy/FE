import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "@/shared/lib/storage";

export const REMIND_COOLDOWN_HOURS = 12;

interface RemindState {
  remindedAt: Record<string, number>;
  remind: (shipId: string) => void;
}

export const useRemindStore = create<RemindState>()(
  persist(
    (set) => ({
      remindedAt: {},
      remind: (shipId) =>
        set((state) => ({ remindedAt: { ...state.remindedAt, [shipId]: Date.now() } })),
    }),
    { name: "jogakbo-remind", storage: createJSONStorage(() => zustandStorage) },
  ),
);

export const remainingCooldownHours = (remindedAt: number | undefined, now: number) => {
  if (!remindedAt) return 0;
  const left = REMIND_COOLDOWN_HOURS * 60 * 60 * 1000 - (now - remindedAt);
  return left > 0 ? Math.ceil(left / (60 * 60 * 1000)) : 0;
};
