import { create } from "zustand";
import { requestNotificationPermission } from "@/shared/lib/notifications";

interface NotificationState {
  enabled: boolean;
  enable: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>()((set) => ({
  enabled: false,
  enable: async () => set({ enabled: await requestNotificationPermission() }),
}));
