import { create, isAxiosError } from "axios";
import { env } from "@/shared/lib/env";
import { tokenStorage } from "@/shared/lib/storage";

export const axiosInstance = create({
  baseURL: env.apiBaseUrl,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      tokenStorage.clear();
    }

    return Promise.reject(error);
  },
);
