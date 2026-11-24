import { daysLeft, effectiveStatus, sumResponses } from "@/features/artistSurvey/lib/surveyResult";
import type { ArtistSurvey } from "@/features/artistSurvey/types";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import type { RegisteredShip } from "@/features/shipRegister/types";
import type { StudioShip } from "@/features/studio/types";

const surveyDetail = (survey: ArtistSurvey) => {
  const status = effectiveStatus(survey);
  if (status === "closed") return "결과 확인";
  const left = daysLeft(survey.deadline);
  return left === 0 ? "오늘 마감" : `마감 D-${left}`;
};

export const surveyToShip = (survey: ArtistSurvey): StudioShip => {
  const { people, quantity } = sumResponses(survey.responses);
  const expected = quantity * getCurrentPrice(survey.tiers, quantity);

  return {
    id: `ship-${survey.id}`,
    surveyId: survey.id,
    title: survey.title,
    image: survey.image,
    status: "survey",
    goodsType: survey.goodsType,
    summary: `응답 ${people}명 · ${quantity}개`,
    detail: surveyDetail(survey),
    progress: survey.targetAmount > 0 ? expected / survey.targetAmount : 0,
    createdAt: survey.createdAt,
    deadlineAt: survey.deadline,
  };
};

export const registeredToShip = (ship: RegisteredShip): StudioShip => {
  const left = daysLeft(ship.deadline);
  return {
    id: ship.id,
    title: ship.title,
    image: ship.image,
    status: "recruiting",
    goodsType: ship.goodsType,
    summary: "₩0 · 0%",
    detail: left === 0 ? "오늘 마감" : `마감 D-${left}`,
    progress: 0,
    createdAt: ship.createdAt,
    deadlineAt: ship.deadline,
  };
};
