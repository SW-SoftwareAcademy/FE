import { SURVEYS } from "@/features/survey/api/surveyMock";
import type { Survey } from "@/features/survey/types";
import { delay } from "@/shared/lib/mock";

export const getSurvey = async (surveyId: string): Promise<Survey | null> => {
  await delay();

  return SURVEYS.find((survey) => survey.id === surveyId) ?? null;
};

export const getArtistSurveys = (artistId: string) =>
  SURVEYS.filter((survey) => survey.artistId === artistId && survey.status === "open");

export const submitSurveyResponse = async (surveyId: string, quantity: number) => {
  await delay(400);

  return { surveyId, quantity };
};

export const cancelSurveyResponse = async (surveyId: string) => {
  await delay(400);

  return { surveyId };
};
