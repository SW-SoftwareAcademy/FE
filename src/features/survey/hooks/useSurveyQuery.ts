import { useQuery } from "@tanstack/react-query";
import { getSurvey } from "@/features/survey/api/surveyApi";

export default function useSurveyQuery(surveyId: string) {
  return useQuery({
    queryKey: ["survey", surveyId],
    queryFn: () => getSurvey(surveyId),
    enabled: surveyId.length > 0,
  });
}
