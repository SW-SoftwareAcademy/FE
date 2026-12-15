import {
  type AxiosRequestConfig,
  create,
  type InternalAxiosRequestConfig,
  isAxiosError,
} from "axios";
import { ApiError, type BaseResponse, toApiError } from "@/shared/api/apiError";
import { acceptsLangParam } from "@/shared/api/langParam";
import i18n, { toAppLanguage } from "@/shared/i18n";
import { env } from "@/shared/lib/env";
import { tokenStorage } from "@/shared/lib/storage";

const REFRESH_PATH = "/api/v1/auth/tokens/refresh";

// 401 이 와도 토큰 재발급을 시도하지 않는 경로 (로그인·가입·재발급 자체)
const AUTH_FREE_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/signup",
  "/api/v1/auth/google",
  REFRESH_PATH,
];

type RetriableConfig = InternalAxiosRequestConfig & { isRetried?: boolean };

interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

export const DEFAULT_TIMEOUT_MS = 10000;
// 로그인·가입은 첫 가입 때 서버가 회원·지갑(Circle) 준비까지 해 10초를 넘길 수 있다
export const AUTH_TIMEOUT_MS = 40000;
// 가입 완료 요청은 서버 처리가 수십 초~몇 분 걸리는 일이 있어 더 넉넉히 기다린다
export const SIGNUP_TIMEOUT_MS = 120000;

export const axiosInstance = create({
  baseURL: env.apiBaseUrl,
  timeout: DEFAULT_TIMEOUT_MS,
  headers: { "Content-Type": "application/json" },
});

// 재발급 전용 (인터셉터를 타지 않아 401 무한 반복이 없다)
const refreshClient = create({ baseURL: env.apiBaseUrl, timeout: DEFAULT_TIMEOUT_MS });

// 재발급 실패(세션 만료) 시 화면 쪽 정리 (로그아웃 처리·캐시 비우기)는 루트 레이아웃이 등록한다
let handleSessionExpired: () => void = () => {};

export const setSessionExpiredHandler = (handler: () => void) => {
  handleSessionExpired = handler;
};

// 액세스 토큰 자동 첨부
axiosInstance.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;

  // 작성 글 번역: 정해진 조회 경로에 지금 앱 언어를 붙인다 (화면이 lang 을 직접 넘기면 그대로 둔다)
  // Orval 쿼리 키는 훅에 넘긴 params 로만 만들어져 여기서 붙인 lang 은 키에 없다.
  // 그래서 언어가 바뀌면 useAppLanguage 가 쿼리를 무효화해 새 언어로 다시 받는다
  if (acceptsLangParam(config.method, config.url) && config.params?.lang === undefined) {
    config.params = { ...config.params, lang: toAppLanguage(i18n.language) ?? "ko" };
  }

  return config;
});

// 동시에 여러 요청이 401 을 받아도 재발급은 한 번만 한다
// 서버는 재발급마다 리프레시 토큰을 새로 주고, 이미 쓴 토큰이 다시 오면 그 기기 세션을 끊는다 (AUTH401_05)
let refreshPromise: Promise<string> | null = null;

// 재발급 응답이 이 상태면 세션을 되살릴 수 없다
// 400 형식 오류 · 401 AUTH401_04(만료·무효)/AUTH401_05(재사용) · 403 AUTH403_01(이용 불가 계정)
const isSessionDead = (error: ApiError) => [400, 401, 403].includes(error.status);

const refreshAccessToken = async () => {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) throw new ApiError({ status: 401, code: "NO_REFRESH_TOKEN", message: "" });

  try {
    const { data } = await refreshClient.post<BaseResponse<SessionTokens>>(REFRESH_PATH, {
      refreshToken,
    });
    tokenStorage.setTokens(data.data.accessToken, data.data.refreshToken);

    return data.data.accessToken;
  } catch (error) {
    const apiError = toApiError(error);
    // 네트워크 끊김·타임아웃·5xx 는 토큰을 지우지 않는다 (다음 요청에서 다시 재발급)
    if (isSessionDead(apiError)) {
      tokenStorage.clear();
      handleSessionExpired();
    }
    throw apiError;
  }
};

const bearerOf = (config: RetriableConfig) => {
  const header = config.headers?.Authorization;
  return typeof header === "string" ? header.replace(/^Bearer /, "") : undefined;
};

axiosInstance.interceptors.response.use(
  (response) => {
    // HTTP 200 이어도 success=false 면 실패로 본다
    const body = response.data as Partial<BaseResponse<unknown>> | undefined;
    if (body && typeof body === "object" && body.success === false) {
      throw new ApiError({
        status: response.status,
        code: body.code ?? "UNKNOWN",
        message: body.message ?? "",
        data: body.data,
      });
    }

    return response;
  },
  async (error: unknown) => {
    const apiError = toApiError(error);
    const config = (isAxiosError(error) ? error.config : undefined) as RetriableConfig | undefined;
    const isAuthFree = AUTH_FREE_PATHS.some((path) => config?.url?.startsWith(path));

    if (apiError.status !== 401 || !config || config.isRetried || isAuthFree) throw apiError;
    if (!tokenStorage.getRefreshToken()) throw apiError;

    config.isRetried = true;

    // 이 요청이 나간 사이 다른 요청이 이미 재발급을 마쳤으면 새 토큰으로 다시 보내기만 한다
    const storedAccessToken = tokenStorage.getAccessToken();
    if (!refreshPromise && storedAccessToken && storedAccessToken !== bearerOf(config)) {
      config.headers.Authorization = `Bearer ${storedAccessToken}`;
      return axiosInstance(config);
    }

    refreshPromise ??= refreshAccessToken().finally(() => {
      refreshPromise = null;
    });

    const accessToken = await refreshPromise;
    config.headers.Authorization = `Bearer ${accessToken}`;

    return axiosInstance(config);
  },
);

// Orval 생성 코드가 쓰는 요청 함수: 응답 껍데기를 벗겨 data 만 돌려준다
export const apiClient = async <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const response = await axiosInstance.request<BaseResponse<T>>({ ...config, ...options });

  return response.data?.data as T;
};

// Orval 이 ErrorType<서버 에러 스키마> 형태로 쓰지만 에러는 모두 ApiError 로 바꿔 던진다
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export type ErrorType<_Error> = ApiError;
export type BodyType<Body> = Body;
