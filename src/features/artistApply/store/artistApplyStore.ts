import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "@/shared/lib/storage";

export type ArtistApplyStatus = "none" | "pending" | "approved" | "rejected";

export interface ArtistApplyForm {
  artistName: string;
  sns: string;
  portfolioUrl: string;
  files: { uri: string; name: string; size?: number; error?: string }[];
}

interface ArtistApplyState {
  status: ArtistApplyStatus;
  appliedAt?: string;
  rejectReason?: { title: string; body: string };
  form?: ArtistApplyForm;
  submit: (form: ArtistApplyForm) => void;
  setStatus: (status: ArtistApplyStatus) => void;
}

const MOCK_REJECT_REASON = {
  title: "본인 작품인지 확인하지 못했어요",
  body: "보내주신 포트폴리오에서 작가님의 작업 과정을 찾지 못했어요. 원화나 작업 과정이 보이는 파일을 함께 올려 주세요.",
};

const monthDay = () => {
  const now = new Date();
  return `${now.getMonth() + 1}.${now.getDate()}`;
};

export const useArtistApplyStore = create<ArtistApplyState>()(
  persist(
    (set) => ({
      status: "none",
      submit: (form) => set({ status: "pending", appliedAt: monthDay(), form }),
      setStatus: (status) =>
        set((state) => ({
          status,
          appliedAt: status === "none" ? undefined : (state.appliedAt ?? "11.06"),
          rejectReason: status === "rejected" ? MOCK_REJECT_REASON : undefined,
          form: status === "none" ? undefined : state.form,
        })),
    }),
    { name: "jogakbo-artist-apply", storage: createJSONStorage(() => zustandStorage) },
  ),
);

export const TAKEN_ARTIST_NAMES = ["하린", "소담", "누리", "다온", "아라", "해솔"];
