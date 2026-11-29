// Web3 안전결제 API 클라이언트 (docs: jogakbo-web3/docs/backend-api.md)
// 기본 주소(EXPO_PUBLIC_WEB3_API_BASE_URL)만 바꾸면 같은 인터페이스의 팀 백엔드로 바꿀 수 있다.
import { create, type AxiosRequestConfig } from "axios";
import { ApiError, type BaseResponse, toApiError } from "@/shared/api/apiError";
import { env } from "@/shared/lib/env";
import { tokenStorage } from "@/shared/lib/storage";
import { useCircleSessionStore } from "@/features/web3/store/circleSessionStore";

// 지갑 로그인(Circle userToken)이 만료됐을 때 서버가 주는 코드
export const CIRCLE_TOKEN_EXPIRED = "WEB3_401_02";

const instance = create({
  baseURL: env.web3ApiBaseUrl,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

instance.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  const { userToken } = useCircleSessionStore.getState();
  if (userToken) config.headers["X-Circle-User-Token"] = userToken;
  return config;
});

export const web3Request = async <T>(config: AxiosRequestConfig): Promise<T> => {
  try {
    const { data } = await instance.request<BaseResponse<T>>(config);
    if (!data.success) {
      throw new ApiError({ status: 200, code: data.code, message: data.message, data: data.data });
    }
    return data.data;
  } catch (error) {
    const apiError = toApiError(error);
    // 지갑 로그인이 만료되면 메모리의 세션을 지워 다시 로그인하게 한다
    if (apiError.code === CIRCLE_TOKEN_EXPIRED) useCircleSessionStore.getState().clear();
    throw apiError;
  }
};
