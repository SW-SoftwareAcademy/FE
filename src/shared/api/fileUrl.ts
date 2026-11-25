import { env } from "@/shared/lib/env";

// 서버 이미지 주소가 /api/v1/files/... 처럼 상대 경로로 오면 API 주소를 붙인다
export const resolveFileUrl = (url?: string | null) => {
  if (!url) return undefined;
  if (/^(https?:|data:|blob:|file:)/.test(url)) return url;

  return `${env.apiBaseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
};
