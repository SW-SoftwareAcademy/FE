import type { ArtistAlertState } from "@/features/artist/types";
import { delay } from "@/shared/lib/mock";

// 없는 작가 입점 알림은 서버 API 가 없어 목으로 둔다
const alertKeywords = new Map<string, number>();

export const getArtistAlert = async (keyword: string): Promise<ArtistAlertState> => ({
  waitingCount: alertKeywords.get(keyword) ?? 12,
  alertRequested: alertKeywords.has(keyword),
});

export const requestArtistAlert = async (keyword: string): Promise<{ waitingCount: number }> => {
  await delay(300);

  const waitingCount = (alertKeywords.get(keyword) ?? 12) + 1;
  alertKeywords.set(keyword, waitingCount);

  return { waitingCount };
};
