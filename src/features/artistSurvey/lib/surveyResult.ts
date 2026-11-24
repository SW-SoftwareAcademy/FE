import {
  LOW_RESPONSE_PEOPLE,
  SHIPPING_COUNTRIES,
  SURVEY_COUNTRY_LABEL,
} from "@/features/artistSurvey/constants";
import type {
  ArtistSurvey,
  SurveyCountryResponse,
  SurveyRespondent,
} from "@/features/artistSurvey/types";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import { toDateKey } from "@/shared/components/ui/DatePickerSheet";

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
  if (!SHIPPING_COUNTRIES.includes(item.country)) return "noShip";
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
    countries: openable.map((item) => SURVEY_COUNTRY_LABEL[item.country]).join("·"),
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

export const daysLeft = (deadline: string, today = toDateKey(new Date())) => {
  const diff = new Date(deadline).getTime() - new Date(today).getTime();
  return Math.round(diff / (24 * 60 * 60 * 1000));
};

export const effectiveStatus = (survey: ArtistSurvey) =>
  survey.status === "open" && daysLeft(survey.deadline) < 0 ? "closed" : survey.status;

const NICKNAMES = [
  "까치발",
  "Haneul",
  "민트",
  "Yuki",
  "Grace",
  "솔",
  "Mina",
  "Sakura",
  "Leo",
  "보름",
  "Hana",
  "Ken",
  "Joy",
  "달빛",
  "Rin",
  "Ami",
];

export const buildRespondents = (survey: ArtistSurvey): SurveyRespondent[] =>
  survey.responses.flatMap((item) => {
    const base = Math.floor(item.quantity / item.people);
    let extra = item.quantity - base * item.people;
    return Array.from({ length: item.people }, (_, index) => {
      const quantity = base + (extra > 0 ? 1 : 0);
      if (extra > 0) extra -= 1;
      const name = NICKNAMES[(index + item.country.charCodeAt(0)) % NICKNAMES.length];
      return {
        id: `${survey.id}-${item.country}-${index}`,
        nickname: index < NICKNAMES.length ? name : `${name}${index}`,
        country: item.country,
        quantity,
      };
    });
  });
