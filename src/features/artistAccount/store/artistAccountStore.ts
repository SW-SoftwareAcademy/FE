import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { INITIAL_PAYOUT } from "@/features/artistAccount/api/artistAccountMock";
import type { OwnerPost, OwnerProfile, PayoutAccounts } from "@/features/artistAccount/types";
import { zustandStorage } from "@/shared/lib/storage";

interface ArtistAccountState {
  profile: Partial<OwnerProfile>;
  posts: OwnerPost[];
  payout: PayoutAccounts;
  readNotificationIds: string[];
  saveProfile: (profile: Partial<OwnerProfile>) => void;
  addPost: (post: OwnerPost) => void;
  savePayout: (payout: PayoutAccounts) => void;
  markRead: (id: string) => void;
}

export const useArtistAccountStore = create<ArtistAccountState>()(
  persist(
    (set) => ({
      profile: {},
      posts: [],
      payout: INITIAL_PAYOUT,
      readNotificationIds: [],
      saveProfile: (profile) => set((state) => ({ profile: { ...state.profile, ...profile } })),
      addPost: (post) => set((state) => ({ posts: [post, ...state.posts] })),
      savePayout: (payout) => set({ payout }),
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
