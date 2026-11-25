import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "@/shared/lib/storage";

export type ArtistApplyStatus = "none" | "pending" | "approved" | "rejected";

export interface ArtistApplyForm {
  artistName: string;
  sns: string;
  portfolioUrl: string;
  files: { uri: string; name: string; size?: number; mimeType?: string; error?: string }[];
}

// 신청 상태의 기준은 서버(GET /members/me) 이고, 여기는 작가 모드 표시용으로 따라 둔다
interface ArtistApplyState {
  status: ArtistApplyStatus;
  form?: ArtistApplyForm;
  submit: (form: ArtistApplyForm) => void;
  // 보내기 전 신청서만 보관 (작가 가입 때 받은 SNS·포트폴리오를 신청 화면에 채워 둔다)
  saveDraft: (form: ArtistApplyForm) => void;
  setStatus: (status: ArtistApplyStatus) => void;
}

export const useArtistApplyStore = create<ArtistApplyState>()(
  persist(
    (set) => ({
      status: "none",
      submit: (form) => set({ status: "pending", form }),
      saveDraft: (form) => set({ form }),
      setStatus: (status) =>
        set((state) => ({ status, form: status === "none" ? undefined : state.form })),
    }),
    { name: "jogakbo-artist-apply", storage: createJSONStorage(() => zustandStorage) },
  ),
);
