import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "@/shared/api/apiError";

// 캐시 유지 시간 단계 (화면별 queryOptions 에서 골라 쓴다)
export const STALE_TIME = {
  // 결제 상태·남은 수량처럼 자주 바뀌는 값
  short: 15 * 1000,
  // 기본값
  default: 60 * 1000,
  // 프로필·설정·목록 필터처럼 잘 안 바뀌는 값
  long: 5 * 60 * 1000,
  // 국가·약관·FAQ 같은 고정 값
  static: 60 * 60 * 1000,
} as const;

const MAX_RETRY = 2;

// 4xx 는 다시 보내도 같은 결과라 재시도하지 않는다 (408·429 제외)
const shouldRetry = (failureCount: number, error: unknown) => {
  if (failureCount >= MAX_RETRY) return false;
  if (!isApiError(error)) return true;
  if (error.isNetworkError || error.status >= 500) return true;

  return error.status === 408 || error.status === 429;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: STALE_TIME.default,
      gcTime: 5 * 60 * 1000,
      retry: shouldRetry,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      // 탑승·결제 같은 요청은 중복 처리 위험이 있어 자동 재시도하지 않는다
      retry: false,
    },
  },
});

// 경로 기준 캐시 무효화: 일반·무한 스크롤 키를 함께 고른다
// 예) invalidateApi("/api/v1/projects") → 목록·상세·견적 모두 다시 불러옴
export const invalidateApi = (...paths: string[]) =>
  queryClient.invalidateQueries({
    predicate: ({ queryKey }) =>
      queryKey.some(
        (part) => typeof part === "string" && paths.some((path) => part.startsWith(path)),
      ),
  });
