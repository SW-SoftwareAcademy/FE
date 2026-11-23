import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "@/shared/lib/storage";

interface FollowState {
  followingIds: string[];
  alertOffIds: string[];
  toggleFollow: (artistId: string) => void;
  toggleAlert: (artistId: string) => void;
}

export const useFollowStore = create<FollowState>()(
  persist(
    (set) => ({
      followingIds: ["harin", "sodam"],
      alertOffIds: [],
      toggleAlert: (artistId) =>
        set((state) => ({
          alertOffIds: state.alertOffIds.includes(artistId)
            ? state.alertOffIds.filter((id) => id !== artistId)
            : [...state.alertOffIds, artistId],
        })),
      toggleFollow: (artistId) =>
        set((state) => ({
          followingIds: state.followingIds.includes(artistId)
            ? state.followingIds.filter((id) => id !== artistId)
            : [...state.followingIds, artistId],
        })),
    }),
    { name: "jogakbo-follow", storage: createJSONStorage(() => zustandStorage) },
  ),
);
