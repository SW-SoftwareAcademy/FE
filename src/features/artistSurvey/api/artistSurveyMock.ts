import { artwork } from "@/features/artist/api/artistMock";
import type { ArtistSurvey } from "@/features/artistSurvey/types";
import { toDateKey } from "@/shared/components/ui/DatePickerSheet";

const dayFromToday = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
};

export const MOCK_ARTIST_SURVEYS: ArtistSurvey[] = [
  {
    id: "survey-moon-rabbit-keyring",
    title: "달토끼 키링",
    image: artwork.hanbokDoll,
    goodsType: "keyring",
    tiers: [
      { minQuantity: 30, price: 11000 },
      { minQuantity: 50, price: 9500 },
      { minQuantity: 100, price: 8000 },
    ],
    targetAmount: 475000,
    maxPerPerson: 5,
    deadline: dayFromToday(9),
    createdAt: dayFromToday(-3),
    status: "open",
    responses: [
      { country: "JP", people: 17, quantity: 30 },
      { country: "US", people: 9, quantity: 14 },
      { country: "PH", people: 3, quantity: 6 },
      { country: "TW", people: 2, quantity: 4 },
    ],
  },
  {
    id: "survey-haechi-stand",
    title: "해치 아크릴 스탠드",
    image: artwork.haechiStatue,
    goodsType: "acrylicStand",
    tiers: [
      { minQuantity: 30, price: 16000 },
      { minQuantity: 50, price: 14000 },
      { minQuantity: 100, price: 12000 },
    ],
    targetAmount: 600000,
    maxPerPerson: 3,
    deadline: dayFromToday(-1),
    createdAt: dayFromToday(-14),
    status: "open",
    responses: [
      { country: "JP", people: 20, quantity: 34 },
      { country: "US", people: 8, quantity: 16 },
      { country: "PH", people: 4, quantity: 8 },
    ],
  },
];
