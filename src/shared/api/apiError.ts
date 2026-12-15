import { isAxiosError } from "axios";

// 서버 공통 응답 껍데기
export interface BaseResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
}

// 화면에서 다루는 에러는 이 하나로 통일한다 (status 0 = 네트워크·타임아웃)
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly data: unknown;
  readonly retryAfterSeconds?: number;

  constructor(params: {
    status: number;
    code: string;
    message: string;
    data?: unknown;
    retryAfterSeconds?: number;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.data = params.data;
    this.retryAfterSeconds = params.retryAfterSeconds;
  }

  get isNetworkError() {
    return this.status === 0;
  }

  // 응답을 기다리다 시간 초과 (서버는 처리를 끝냈을 수도 있다)
  get isTimeout() {
    return this.code === TIMEOUT_ERROR_CODE;
  }
}

export const NETWORK_ERROR_CODE = "NETWORK_ERROR";
export const TIMEOUT_ERROR_CODE = "TIMEOUT";

// Retry-After 는 남은 초(예: "1800") 또는 HTTP 날짜 형식으로 올 수 있다
const parseRetryAfter = (value: unknown) => {
  if (value === undefined || value === null || value === "") return undefined;

  const seconds = Number(value);
  if (Number.isFinite(seconds)) return seconds > 0 ? seconds : undefined;

  const until = Date.parse(String(value));
  if (Number.isNaN(until)) return undefined;

  const remaining = Math.ceil((until - Date.now()) / 1000);
  return remaining > 0 ? remaining : undefined;
};

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;

  if (isAxiosError<Partial<BaseResponse<unknown>>>(error)) {
    const response = error.response;
    if (!response) {
      const timedOut = error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
      return new ApiError({
        status: 0,
        code: timedOut ? TIMEOUT_ERROR_CODE : NETWORK_ERROR_CODE,
        message: error.message,
      });
    }

    return new ApiError({
      status: response.status,
      code: response.data?.code ?? `HTTP_${response.status}`,
      message: response.data?.message ?? error.message,
      data: response.data?.data,
      retryAfterSeconds: parseRetryAfter(response.headers["retry-after"]),
    });
  }

  return new ApiError({
    status: 0,
    code: "UNKNOWN",
    message: error instanceof Error ? error.message : String(error),
  });
};

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

// 화면 노출용 문구 (서버 message 우선, 없으면 fallback)
export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (!isApiError(error) || error.isNetworkError) return fallback;
  return error.message || fallback;
};
