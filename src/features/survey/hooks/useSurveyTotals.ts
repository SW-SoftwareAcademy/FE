import { useMySurveyQuantity } from "@/features/survey/store/surveyResponseStore";
import type { Survey } from "@/features/survey/types";

export default function useSurveyTotals(survey: Survey) {
  const storedQuantity = useMySurveyQuantity(survey.id);

  // 서버에서 받은 수요조사는 합계에 내 응답이 이미 들어 있다
  if (survey.myQuantity !== undefined) {
    return {
      myQuantity: survey.myQuantity,
      countedMine: 0,
      respondentCount: survey.baseRespondentCount,
      totalQuantity: survey.baseQuantity,
    };
  }

  // 목업 수요조사 (작가 프로필 등): 기기에 저장한 내 응답을 더한다
  const countedMine = survey.status === "open" ? storedQuantity : 0;

  return {
    myQuantity: storedQuantity,
    countedMine,
    respondentCount: survey.baseRespondentCount + (countedMine > 0 ? 1 : 0),
    totalQuantity: survey.baseQuantity + countedMine,
  };
}
