import { toApiError } from "@/shared/api/apiError";

// 새 지갑이 Circle 에 생길 때까지 조회를 몇 번 반복한다 (404 만 기다리고 다른 오류는 바로 알린다).
// Circle 은 PIN 설정이 끝난 뒤 지갑을 비동기로 만들어 바로 조회하면 아직 없다
export const WALLET_WAIT_DELAYS_MS = [1000, 1500, 2000, 3000, 4000, 5000];

export const waitForWallet = async <T>(
  fetchWallet: () => Promise<T>,
  delays: number[] = WALLET_WAIT_DELAYS_MS,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
): Promise<T> => {
  for (const delay of delays) {
    try {
      return await fetchWallet();
    } catch (error) {
      if (toApiError(error).status !== 404) throw error;
      await sleep(delay);
    }
  }
  return fetchWallet();
};
