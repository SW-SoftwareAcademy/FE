import {
  LOW_RESPONSE_PEOPLE,
  SHIPPING_COUNTRIES,
} from "@/features/artistSurvey/constants";
import type { ArtistSurvey, SurveyCountryResponse } from "@/features/artistSurvey/types";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import { countryName } from "@/shared/lib/countryName";
import { daysUntil } from "@/shared/lib/deadline";

export const sumResponses = (responses: SurveyCountryResponse[]) =>
  responses.reduce(
    (total, item) => ({
      people: total.people + item.people,
      quantity: total.quantity + item.quantity,
    }),
    { people: 0, quantity: 0 },
  );

export type CountryNote = "low" | "noShip" | undefined;

export const countryNote = (item: SurveyCountryResponse): CountryNote => {
  if (item.shippingSupported === false || !SHIPPING_COUNTRIES.includes(item.country)) {
    return "noShip";
  }
  if (item.people < LOW_RESPONSE_PEOPLE) return "low";
  return undefined;
};

export const COUNTRY_NOTE_LABEL: Record<Exclude<CountryNote, undefined>, string> = {
  low: "응답이 적어 묶음 배송비가 높아요",
  noShip: "아직 배가 가지 않는 나라예요",
};

export const openableSummary = (survey: ArtistSurvey) => {
  const openable = survey.responses.filter((item) => countryNote(item) === undefined);
  if (openable.length === 0) return null;
  const { quantity } = sumResponses(openable);
  const amount = quantity * getCurrentPrice(survey.tiers, quantity);
  return {
    countries: openable.map((item) => countryName(item.country)).join("·"),
    countryCodes: openable.map((item) => item.country),
    quantity,
    amount,
  };
};

export const priceRangeLabel = (survey: ArtistSurvey) => {
  const first = survey.tiers[0]?.price ?? 0;
  const last = survey.tiers[survey.tiers.length - 1]?.price ?? 0;
  return `₩${first.toLocaleString("ko-KR")}~${last.toLocaleString("ko-KR")}`;
};

// 마감까지 남은 날 (공통 D-day 계산: KST 달력 날짜 차이, 지나면 음수)
export const daysLeft = (deadline: string, now: Date = new Date()) => daysUntil(deadline, now) ?? 0;

export const effectiveStatus = (survey: ArtistSurvey) =>
  survey.status === "open" && daysLeft(survey.deadline) < 0 ? "closed" : survey.status;
