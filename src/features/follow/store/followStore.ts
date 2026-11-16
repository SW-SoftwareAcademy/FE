import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "@/shared/lib/storage";

interface FollowState {
  followingIds: string[];
  toggleFollow: (artistId: string) => void;
}

export const useFollowStore = create<FollowState>()(
  persist(
    (set) => ({
      followingIds: ["harin", "sodam"],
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
