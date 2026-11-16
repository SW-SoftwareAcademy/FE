import { useMySurveyQuantity } from "@/features/survey/store/surveyResponseStore";
import type { Survey } from "@/features/survey/types";

export default function useSurveyTotals(survey: Survey) {
  const myQuantity = useMySurveyQuantity(survey.id);
  const counted = survey.status === "open" ? myQuantity : 0;

  return {
    myQuantity,
    respondentCount: survey.baseRespondentCount + (counted > 0 ? 1 : 0),
    totalQuantity: survey.baseQuantity + counted,
  };
}
