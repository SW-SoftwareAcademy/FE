import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { INITIAL_GUIDE_RECORDS } from "@/features/guide/api/guideMock";
import { formatAnalyzedAt } from "@/features/guide/lib/guideResult";
import type { GuideInput, GuideRecord, GuideResult } from "@/features/guide/types";
import { zustandStorage } from "@/shared/lib/storage";
import type { ImageAsset } from "@/shared/types/image";

interface GuideState {
  records: GuideRecord[];
  saveDraft: (
    id: string,
    input: GuideInput,
    extra?: { proposalId?: string; image?: ImageAsset },
  ) => void;
  complete: (id: string, result: GuideResult) => void;
}

export const useGuideStore = create<GuideState>()(
  persist(
    (set) => ({
      records: INITIAL_GUIDE_RECORDS,
      saveDraft: (id, input, extra) =>
        set((state) => {
          const existing = state.records.find((record) => record.id === id);
          const next: GuideRecord = {
            ...existing,
            id,
            status: existing?.status ?? "draft",
            updatedAt: formatAnalyzedAt(),
            input,
            proposalId: extra?.proposalId ?? existing?.proposalId,
            image: existing?.image ?? extra?.image,
          };
          return {
            records: [next, ...state.records.filter((record) => record.id !== id)],
          };
        }),
      complete: (id, result) =>
        set((state) => ({
          records: state.records.map((record) =>
            record.id === id
              ? { ...record, status: "done", updatedAt: result.analyzedAt, result }
              : record,
          ),
        })),
    }),
    { name: "jogakbo-guide", storage: createJSONStorage(() => zustandStorage) },
  ),
);

export function useGuideRecord(id: string | undefined) {
  const records = useGuideStore((state) => state.records);
  return useMemo(() => records.find((record) => record.id === id), [records, id]);
}

export function useDoneGuideRecords() {
  const records = useGuideStore((state) => state.records);
  return useMemo(() => records.filter((record) => record.status === "done"), [records]);
}
