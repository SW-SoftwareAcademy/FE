// USDC 안전결제 뒤 뱃표가 결제 완료로 바뀔 때까지 다시 읽기 (서버 요청 없이 fetchQuery 를 흉내 낸다)
const mockFetchQuery = jest.fn();
const mockInvalidateApi = jest.fn((..._paths: string[]) => Promise.resolve());

jest.mock("@/shared/api/queryClient", () => ({
  queryClient: { fetchQuery: (...args: unknown[]) => mockFetchQuery(...args) },
  invalidateApi: (...paths: string[]) => mockInvalidateApi(...paths),
}));
jest.mock("@/shared/api/generated/boat-ticket/boat-ticket", () => ({
  getGetParticipationQueryOptions: (id: number) => ({ queryKey: [`/api/v1/participations/${id}`] }),
}));

import {
  PAID_POLL_LIMIT,
  PAID_POLL_MS,
  watchEscrowPaid,
} from "@/features/web3/lib/watchEscrowPaid";

const flush = async () => {
  for (let i = 0; i < 5; i += 1) await Promise.resolve();
};

describe("안전결제 뒤 뱃표 다시 읽기", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockFetchQuery.mockReset();
    mockInvalidateApi.mockClear();
  });
  afterEach(() => jest.useRealTimers());

  it("결제 대기에서 벗어나면 목록 · 결제 대기 배너 · 마이 요약을 새로 읽고 멈춘다", async () => {
    mockFetchQuery
      .mockResolvedValueOnce({ displayState: "PAYMENT_PENDING", status: "PAYMENT_PENDING" })
      .mockResolvedValueOnce({ displayState: "DEPARTURE_PENDING", status: "DEPARTURE_PENDING" });
    watchEscrowPaid(101);
    // 같은 뱃표를 또 지켜보라고 해도 한 번만 돈다
    watchEscrowPaid(101);

    jest.advanceTimersByTime(PAID_POLL_MS);
    await flush();
    expect(mockFetchQuery).toHaveBeenCalledTimes(1);
    expect(mockInvalidateApi).not.toHaveBeenCalled();

    jest.advanceTimersByTime(PAID_POLL_MS);
    await flush();
    expect(mockFetchQuery).toHaveBeenCalledTimes(2);
    expect(mockInvalidateApi).toHaveBeenCalledWith(
      "/api/v1/participations",
      "/api/v1/projects",
      "/api/v1/members/me",
    );

    jest.advanceTimersByTime(PAID_POLL_MS * 3);
    await flush();
    expect(mockFetchQuery).toHaveBeenCalledTimes(2);
  });

  it("서버가 계속 결제 대기면 정해진 횟수까지만 다시 읽는다", async () => {
    mockFetchQuery.mockResolvedValue({ displayState: "PAYMENT_PENDING" });
    watchEscrowPaid(202);
    for (let i = 0; i < PAID_POLL_LIMIT + 3; i += 1) {
      jest.advanceTimersByTime(PAID_POLL_MS);
      await flush();
    }
    expect(mockFetchQuery).toHaveBeenCalledTimes(PAID_POLL_LIMIT);
    expect(mockInvalidateApi).toHaveBeenCalledTimes(1);
  });
});
