import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ShipChange } from "@/features/shipManage/types";
import { zustandStorage } from "@/shared/lib/storage";

interface ShipManageState {
  changes: Record<string, ShipChange>;
  change: (id: string, patch: ShipChange) => void;
}

export const useShipManageStore = create<ShipManageState>()(
  persist(
    (set) => ({
      changes: {},
      change: (id, patch) =>
        set((state) => ({
          changes: {
            ...state.changes,
            [id]: {
              ...state.changes[id],
              ...patch,
              shipments: patch.shipments
                ? { ...state.changes[id]?.shipments, ...patch.shipments }
                : state.changes[id]?.shipments,
            },
          },
        })),
    }),
    { name: "jogakbo-ship-manage", storage: createJSONStorage(() => zustandStorage) },
  ),
);
