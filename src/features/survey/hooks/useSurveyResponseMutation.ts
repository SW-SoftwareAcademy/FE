import { useMutation } from "@tanstack/react-query";
import { toSurveyId } from "@/features/survey/hooks/useSurveyQuery";
import { getApiErrorMessage, isApiError } from "@/shared/api/apiError";
import type { SurveyDetail } from "@/shared/api/generated/model";
import {
  deleteMySurveyResponse,
  getGetSurveyQueryKey,
  putMySurveyResponse,
} from "@/shared/api/generated/survey/survey";
import { invalidateApi, queryClient } from "@/shared/api/queryClient";
import { useToastStore } from "@/shared/stores/toastStore";

type Totals = Pick<
  SurveyDetail,
  "respondentCount" | "requestedQuantity" | "estimatedUnitPrice" | "displayEstimatedUnitPrice"
>;

// 응답 결과의 합계를 바로 반영하고, 나라별 응답은 다시 불러온다
const applyTotals = (surveyId: number, totals: Totals, myResponse: SurveyDetail["myResponse"]) => {
  queryClient.setQueryData<SurveyDetail>(getGetSurveyQueryKey(surveyId), (old) =>
    old
      ? {
          ...old,
          respondentCount: totals.respondentCount,
          requestedQuantity: totals.requestedQuantity,
          estimatedUnitPrice: totals.estimatedUnitPrice,
          displayEstimatedUnitPrice: totals.displayEstimatedUnitPrice,
          myResponse,
        }
      : old,
  );
  invalidateApi(`/api/v1/surveys/${surveyId}`, "/api/v1/projects");
};

// SURVEY409_01: 그사이 마감됐으면 상세를 다시 불러와 마감 화면으로 바꾼다
const handleError = (surveyId: number, error: unknown, fallback: string) => {
  if (isApiError(error) && error.code === "SURVEY409_01") {
    invalidateApi(`/api/v1/surveys/${surveyId}`);
  }
  useToastStore.getState().show(getApiErrorMessage(error, fallback));
};

export function useSubmitSurveyResponse(id: string) {
  const surveyId = toSurveyId(id);

  return useMutation({
    mutationFn: (quantity: number) => putMySurveyResponse(surveyId, { quantity }),
    onSuccess: (saved) =>
      applyTotals(surveyId, saved, { quantity: saved.quantity, countryCode: saved.countryCode }),
    onError: (error) => handleError(surveyId, error, "응답을 저장하지 못했어요"),
  });
}

export function useCancelSurveyResponse(id: string) {
  const surveyId = toSurveyId(id);

  return useMutation({
    mutationFn: () => deleteMySurveyResponse(surveyId),
    onSuccess: (removed) => applyTotals(surveyId, removed, undefined),
    onError: (error) => handleError(surveyId, error, "응답을 취소하지 못했어요"),
  });
}
