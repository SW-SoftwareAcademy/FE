import { create } from "zustand";
import type { BoardingResponse } from "@/shared/api/generated/model";

// 방금 탑승·대기한 결과 (탑승 완료 화면 표시용, 탑승 ID 기준)
interface BoardingState {
  results: Record<string, BoardingResponse>;
  save: (result: BoardingResponse) => void;
}

export const useBoardingStore = create<BoardingState>()((set) => ({
  results: {},
  save: (result) =>
    set((state) =>
      result.participationId === undefined
        ? state
        : { results: { ...state.results, [result.participationId]: result } },
    ),
}));
