import { MY_PROPOSALS, MY_SURVEY_RESPONSES } from "@/features/mypage/api/myActivityMock";
import { useSurveyResponseStore } from "@/features/survey/store/surveyResponseStore";

export default function useMyActivity() {
  const quantities = useSurveyResponseStore((state) => state.quantities);

  const responses = MY_SURVEY_RESPONSES.flatMap((response) => {
    if (response.status !== "open") return [response];
    const quantity = quantities[response.surveyId] ?? 0;
    return quantity > 0 ? [{ ...response, quantity }] : [];
  });

  return { proposals: MY_PROPOSALS, responses };
}
