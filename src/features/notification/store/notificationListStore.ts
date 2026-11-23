import { create } from "zustand";
import { INITIAL_UNREAD_IDS } from "@/features/notification/api/notificationMock";

interface NotificationListState {
  unreadIds: string[];
  markRead: (id: string) => void;
  markAllRead: () => void;
}

export const useNotificationListStore = create<NotificationListState>()((set) => ({
  unreadIds: INITIAL_UNREAD_IDS,
  markRead: (id) => set((state) => ({ unreadIds: state.unreadIds.filter((item) => item !== id) })),
  markAllRead: () => set({ unreadIds: [] }),
}));

export const useUnreadNotificationCount = () =>
  useNotificationListStore((state) => state.unreadIds.length);
