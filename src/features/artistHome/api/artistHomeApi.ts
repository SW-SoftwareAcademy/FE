import type { ArtistHomeData } from "@/features/artistHome/types";
import { STUDIO_SHIPS } from "@/features/studio/api/studioMock";
import { delay } from "@/shared/lib/mock";

export type ArtistHomeMock = "default" | "empty" | "first";

const madeShip = STUDIO_SHIPS.find((ship) => ship.status === "made");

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
  shipping: madeShip && { id: madeShip.id, title: madeShip.title, countryLabel: "일본" },
};

export const countTodos = (data: ArtistHomeData) =>
  [data.payingShip, data.shipping, data.proposals].filter(Boolean).length;

export const getArtistHome = async (mock: ArtistHomeMock = "default"): Promise<ArtistHomeData> => {
  await delay(700);
  if (mock === "empty") return { hasShips: true };
  if (mock === "first") return { hasShips: false };
  return ARTIST_HOME;
};
