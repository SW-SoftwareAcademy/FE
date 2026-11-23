import { create } from "zustand";
import { useSessionStore } from "@/shared/stores/sessionStore";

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

export const useMySurveyQuantity = (surveyId: string) => {
  const quantity = useSurveyResponseStore((state) => state.quantities[surveyId] ?? 0);
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  return isLoggedIn ? quantity : 0;
};
