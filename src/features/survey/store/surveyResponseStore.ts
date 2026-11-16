import { create } from "zustand";

interface SurveyResponseState {
  quantities: Record<string, number>;
  setQuantity: (surveyId: string, quantity: number) => void;
  removeResponse: (surveyId: string) => void;
}

export const useSurveyResponseStore = create<SurveyResponseState>()((set) => ({
  quantities: { "survey-tiger-keyring": 2 },
  setQuantity: (surveyId, quantity) =>
    set((state) => ({ quantities: { ...state.quantities, [surveyId]: quantity } })),
  removeResponse: (surveyId) =>
    set((state) => {
      const { [surveyId]: _removed, ...rest } = state.quantities;
      return { quantities: rest };
    }),
}));

export const useMySurveyQuantity = (surveyId: string) =>
  useSurveyResponseStore((state) => state.quantities[surveyId] ?? 0);
