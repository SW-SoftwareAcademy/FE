import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { RECEIVED_PROPOSALS } from "@/features/studio/api/studioMock";
import type { ProposalBoxStatus, ReceivedProposal, RejectReason } from "@/features/studio/types";
import { zustandStorage } from "@/shared/lib/storage";

interface ProposalChange {
  status: ProposalBoxStatus;
  rejectReason?: RejectReason;
}

interface ProposalBoxState {
  changes: Record<string, ProposalChange>;
  accept: (id: string) => void;
  reject: (id: string, reason?: RejectReason) => void;
}

export const useProposalBoxStore = create<ProposalBoxState>()(
  persist(
    (set) => ({
      changes: {},
      accept: (id) =>
        set((state) => ({ changes: { ...state.changes, [id]: { status: "accepted" } } })),
      reject: (id, reason) =>
        set((state) => ({
          changes: { ...state.changes, [id]: { status: "rejected", rejectReason: reason } },
        })),
    }),
    { name: "jogakbo-proposal-box", storage: createJSONStorage(() => zustandStorage) },
  ),
);

export function useReceivedProposals(): ReceivedProposal[] {
  const changes = useProposalBoxStore((state) => state.changes);
  return useMemo(
    () => RECEIVED_PROPOSALS.map((proposal) => ({ ...proposal, ...changes[proposal.id] })),
    [changes],
  );
}

export function useNewProposalSummary() {
  const proposals = useReceivedProposals();
  return useMemo(() => {
    const fresh = proposals.filter((proposal) => proposal.status === "new");
    const counts = new Map<string, number>();
    fresh.forEach((proposal) => {
      const label = GOODS_TYPE_LABEL[proposal.goodsType];
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    const breakdown = [...counts.entries()]
      .map(([label, count]) => `${label} ${count}`)
      .join(" · ");
    return { count: fresh.length, breakdown };
  }, [proposals]);
}
