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

const cooldownLeftMs = (remindedAt: number | undefined, now: number) =>
  remindedAt ? Math.max(0, REMIND_COOLDOWN_HOURS * 60 * 60 * 1000 - (now - remindedAt)) : 0;

export const remainingCooldownHours = (remindedAt: number | undefined, now: number) =>
  Math.ceil(cooldownLeftMs(remindedAt, now) / (60 * 60 * 1000));

export const remainingCooldownLabel = (remindedAt: number | undefined, now: number) => {
  const minutes = Math.ceil(cooldownLeftMs(remindedAt, now) / (60 * 1000));
  if (minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}시간 ${minutes % 60}분` : `${minutes}분`;
};
