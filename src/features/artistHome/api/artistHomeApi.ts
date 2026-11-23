import type { ArtistHomeData } from "@/features/artistHome/types";
import { delay } from "@/shared/lib/mock";

export type ArtistHomeMock = "default" | "empty" | "first";

export const ARTIST_HOME: ArtistHomeData = {
  hasShips: true,
  payingShip: {
    id: "ship-moon-rabbit",
    title: "달토끼 아크릴 키링",
    totalPeople: 20,
    paidPeople: 14,
    waitingQuantity: 9,
    remainingLabel: "1일 14시간",
  },
  shipping: { id: "ship-hojakdo-sticker", title: "호작도 스티커 세트", countryLabel: "일본" },
  proposals: { count: 3, breakdown: "키링 2 · 엽서 1" },
};

export const countTodos = (data: ArtistHomeData) =>
  [data.payingShip, data.shipping, data.proposals].filter(Boolean).length;

export const NEW_PROPOSAL_COUNT = ARTIST_HOME.proposals?.count ?? 0;

export const getArtistHome = async (mock: ArtistHomeMock = "default"): Promise<ArtistHomeData> => {
  await delay(700);
  if (mock === "empty") return { hasShips: true };
  if (mock === "first") return { hasShips: false };
  return ARTIST_HOME;
};
