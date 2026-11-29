import { create } from "zustand";
import type { ShipDraft } from "@/features/shipRegister/types";
interface ShipPreviewState {
  draft: ShipDraft | null;
  setDraft: (draft: ShipDraft) => void;
}

export const useShipPreviewStore = create<ShipPreviewState>()((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
}));
