import { useCallback } from "react";
import { toSurvey } from "@/features/survey/lib/mappers";
import { useGetSurvey } from "@/shared/api/generated/survey/survey";
import type { SurveyDetail } from "@/shared/api/generated/model";
import { STALE_TIME } from "@/shared/api/queryClient";
import useCountryName from "@/shared/hooks/useCountryName";

export const toSurveyId = (id: string) => {
  const surveyId = Number(id);
  return Number.isInteger(surveyId) && surveyId > 0 ? surveyId : 0;
};

export default function useSurveyQuery(id: string) {
  const surveyId = toSurveyId(id);
  // 나라 이름(서버 국가 목록)을 받으면 다시 만든다
  const nameOf = useCountryName();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const select = useCallback((detail: SurveyDetail) => toSurvey(detail), [nameOf]);

  return useGetSurvey(surveyId, undefined, {
    query: { enabled: surveyId > 0, staleTime: STALE_TIME.short, select },
  });
}
