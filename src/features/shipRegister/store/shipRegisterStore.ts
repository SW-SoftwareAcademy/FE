import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { INITIALLY_REGISTERED_PLAN_IDS } from "@/features/shipRegister/constants";
import type { ShipDraft } from "@/features/shipRegister/types";
import { zustandStorage } from "@/shared/lib/storage";

interface ShipRegisterState {
  registeredPlanIds: string[];
  markPlanRegistered: (planId: string) => void;
}

export const useShipRegisterStore = create<ShipRegisterState>()(
  persist(
    (set) => ({
      registeredPlanIds: INITIALLY_REGISTERED_PLAN_IDS,
      // 조각비책 기획으로 등록했는지 표시 (조각비책은 아직 목 데이터)
      markPlanRegistered: (planId) =>
        set((state) => ({
          registeredPlanIds: state.registeredPlanIds.includes(planId)
            ? state.registeredPlanIds
            : [...state.registeredPlanIds, planId],
        })),
    }),
    { name: "jogakbo-ship-register", storage: createJSONStorage(() => zustandStorage) },
  ),
);

interface ShipPreviewState {
  draft: ShipDraft | null;
  setDraft: (draft: ShipDraft) => void;
}

export const useShipPreviewStore = create<ShipPreviewState>()((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
}));
