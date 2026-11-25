import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "@/shared/lib/storage";

interface ArtistAccountState {
  readNotificationIds: string[];
  markRead: (id: string) => void;
}

export const useArtistAccountStore = create<ArtistAccountState>()(
  persist(
    (set) => ({
      readNotificationIds: [],
      markRead: (id) =>
        set((state) =>
          state.readNotificationIds.includes(id)
            ? state
            : { readNotificationIds: [...state.readNotificationIds, id] },
        ),
    }),
    { name: "jogakbo-artist-account", storage: createJSONStorage(() => zustandStorage) },
  ),
);
