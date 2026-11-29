import { toSurvey } from "@/features/survey/lib/mappers";
import { useGetSurvey } from "@/shared/api/generated/survey/survey";
import { STALE_TIME } from "@/shared/api/queryClient";

export const toSurveyId = (id: string) => {
  const surveyId = Number(id);
  return Number.isInteger(surveyId) && surveyId > 0 ? surveyId : 0;
};

export default function useSurveyQuery(id: string) {
  const surveyId = toSurveyId(id);

  return useGetSurvey(surveyId, undefined, {
    query: { enabled: surveyId > 0, staleTime: STALE_TIME.short, select: toSurvey },
  });
}
