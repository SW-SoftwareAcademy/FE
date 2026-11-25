import { SURVEYS } from "@/features/survey/api/surveyMock";

// 작가 프로필 배 탭용 목업 (작가 프로필 API 연동 때 교체)
export const getArtistSurveys = (artistId: string) =>
  SURVEYS.filter((survey) => survey.artistId === artistId && survey.status === "open");
