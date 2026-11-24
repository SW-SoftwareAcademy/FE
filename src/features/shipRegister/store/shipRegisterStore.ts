import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { INITIALLY_REGISTERED_PLAN_IDS } from "@/features/shipRegister/api/guidePlanMock";
import type { RegisteredShip, ShipDraft } from "@/features/shipRegister/types";
import { zustandStorage } from "@/shared/lib/storage";

interface ShipRegisterState {
  registered: RegisteredShip[];
  registeredPlanIds: string[];
  register: (ship: RegisteredShip, planId?: string) => void;
}

export const useShipRegisterStore = create<ShipRegisterState>()(
  persist(
    (set) => ({
      registered: [],
      registeredPlanIds: INITIALLY_REGISTERED_PLAN_IDS,
      register: (ship, planId) =>
        set((state) => ({
          registered: [ship, ...state.registered],
          registeredPlanIds:
            planId && !state.registeredPlanIds.includes(planId)
              ? [...state.registeredPlanIds, planId]
              : state.registeredPlanIds,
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
