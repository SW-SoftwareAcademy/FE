import { AxiosError, AxiosHeaders } from "axios";
import { ApiError, getApiErrorMessage, toApiError } from "@/shared/api/apiError";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { parseServerDate } from "@/shared/api/serverDate";

const axiosErrorWith = (status: number, data: unknown, headers: Record<string, string> = {}) =>
  new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    statusText: "",
    data,
    headers,
    config: { headers: new AxiosHeaders() },
  });

describe("toApiError", () => {
  it("서버 에러 응답의 code·message·Retry-After 를 담는다", () => {
    const error = toApiError(
      axiosErrorWith(
        429,
        { success: false, code: "AUTH429_02", message: "잠시 후 다시" },
        {
          "retry-after": "300",
        },
      ),
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(429);
    expect(error.code).toBe("AUTH429_02");
    expect(error.message).toBe("잠시 후 다시");
    expect(error.retryAfterSeconds).toBe(300);
  });

  it("HTTP 날짜 형식의 Retry-After 를 남은 초로 바꾼다", () => {
    const until = new Date(Date.now() + 120 * 1000).toUTCString();
    const error = toApiError(axiosErrorWith(429, null, { "retry-after": until }));

    expect(error.retryAfterSeconds).toBeGreaterThan(100);
    expect(error.retryAfterSeconds).toBeLessThanOrEqual(120);
  });

  it("응답이 없으면 네트워크 에러(status 0)로 본다", () => {
    const error = toApiError(new AxiosError("Network Error", "ERR_NETWORK"));

    expect(error.isNetworkError).toBe(true);
    expect(getApiErrorMessage(error, "연결을 확인해 주세요")).toBe("연결을 확인해 주세요");
  });
});

describe("pageInfiniteOptions", () => {
  it("마지막 페이지가 아니면 다음 page 를 돌려준다", () => {
    const page = { content: [1], pageInfo: { page: 0, totalPages: 2 } };

    expect(pageInfiniteOptions.getNextPageParam(page)).toBe(1);
    expect(
      pageInfiniteOptions.getNextPageParam({ ...page, pageInfo: { page: 1, totalPages: 2 } }),
    ).toBeUndefined();
  });

  it("모든 페이지 항목을 이어 붙인다", () => {
    expect(flattenPages([{ content: [1, 2] }, { content: [3] }, undefined])).toEqual([1, 2, 3]);
  });
});

describe("parseServerDate", () => {
  it("시간대 없는 서버 시각을 KST 로 읽는다", () => {
    expect(parseServerDate("2026-10-03T14:27:44")?.toISOString()).toBe("2026-10-03T05:27:44.000Z");
    expect(parseServerDate("2026-10-03T05:27:44Z")?.toISOString()).toBe("2026-10-03T05:27:44.000Z");
    expect(parseServerDate(null)).toBeUndefined();
  });

  it("6자리 소수 초도 KST 로 읽는다", () => {
    expect(parseServerDate("2026-10-11T17:06:06.585713")?.toISOString()).toBe(
      "2026-10-11T08:06:06.585Z",
    );
  });
});
