import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ArtistViewMode } from "@/features/artist/types";
import { zustandStorage } from "@/shared/lib/storage";

interface ArtistViewState {
  viewMode: ArtistViewMode;
  setViewMode: (viewMode: ArtistViewMode) => void;
}

export const useArtistViewStore = create<ArtistViewState>()(
  persist(
    (set) => ({
      viewMode: "list",
      setViewMode: (viewMode) => set({ viewMode }),
    }),
    { name: "jogakbo-artist-view", storage: createJSONStorage(() => zustandStorage) },
  ),
);
