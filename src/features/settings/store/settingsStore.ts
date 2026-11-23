import { create } from "zustand";

export type AlertKey = "payment" | "deadline" | "newShip" | "production" | "marketing";
export type LanguageCode = "ko" | "en" | "ja" | "fil";
export type CurrencyCode = "KRW" | "USD" | "JPY";

interface SettingsState {
  alerts: Record<AlertKey, boolean>;
  marketingAgreedAt?: string;
  language: LanguageCode;
  currency: CurrencyCode;
  setAlert: (key: AlertKey, value: boolean) => void;
  setLanguage: (language: LanguageCode) => void;
  setCurrency: (currency: CurrencyCode) => void;
}

const today = () => {
  const now = new Date();
  return `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")}`;
};

export const useSettingsStore = create<SettingsState>()((set) => ({
  alerts: { payment: true, deadline: true, newShip: true, production: true, marketing: false },
  language: "ko",
  currency: "KRW",
  setAlert: (key, value) =>
    set((state) => ({
      alerts: { ...state.alerts, [key]: value },
      marketingAgreedAt:
        key === "marketing" ? (value ? today() : undefined) : state.marketingAgreedAt,
    })),
  setLanguage: (language) => set({ language }),
  setCurrency: (currency) => set({ currency }),
}));
