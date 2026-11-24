import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MOCK_ARTIST_SURVEYS } from "@/features/artistSurvey/api/artistSurveyMock";
import type { ArtistSurvey, ArtistSurveyStatus } from "@/features/artistSurvey/types";
import { zustandStorage } from "@/shared/lib/storage";

interface ArtistSurveyState {
  created: ArtistSurvey[];
  statusChanges: Record<string, ArtistSurveyStatus>;
  open: (survey: ArtistSurvey) => void;
  cancel: (id: string) => void;
  convert: (id: string) => void;
}

export const useArtistSurveyStore = create<ArtistSurveyState>()(
  persist(
    (set) => ({
      created: [],
      statusChanges: {},
      open: (survey) => set((state) => ({ created: [survey, ...state.created] })),
      cancel: (id) =>
        set((state) => ({ statusChanges: { ...state.statusChanges, [id]: "cancelled" } })),
      convert: (id) =>
        set((state) => ({ statusChanges: { ...state.statusChanges, [id]: "converted" } })),
    }),
    { name: "jogakbo-artist-survey", storage: createJSONStorage(() => zustandStorage) },
  ),
);

export const selectArtistSurveys = (state: Pick<ArtistSurveyState, "created" | "statusChanges">) =>
  [...state.created, ...MOCK_ARTIST_SURVEYS].map((survey) => ({
    ...survey,
    status: state.statusChanges[survey.id] ?? survey.status,
  }));

export function useArtistSurveys() {
  const created = useArtistSurveyStore((state) => state.created);
  const statusChanges = useArtistSurveyStore((state) => state.statusChanges);
  return useMemo(() => selectArtistSurveys({ created, statusChanges }), [created, statusChanges]);
}

export function useArtistSurvey(id: string | undefined) {
  const surveys = useArtistSurveys();
  return surveys.find((survey) => survey.id === id);
}
