import { useMutation } from "@tanstack/react-query";
import { cancelSurveyResponse, submitSurveyResponse } from "@/features/survey/api/surveyApi";
import { useSurveyResponseStore } from "@/features/survey/store/surveyResponseStore";

export function useSubmitSurveyResponse(surveyId: string) {
  const setQuantity = useSurveyResponseStore((state) => state.setQuantity);

  return useMutation({
    mutationFn: (quantity: number) => submitSurveyResponse(surveyId, quantity),
    onSuccess: ({ quantity }) => setQuantity(surveyId, quantity),
  });
}

export function useCancelSurveyResponse(surveyId: string) {
  const removeResponse = useSurveyResponseStore((state) => state.removeResponse);

  return useMutation({
    mutationFn: () => cancelSurveyResponse(surveyId),
    onSuccess: () => removeResponse(surveyId),
  });
}
