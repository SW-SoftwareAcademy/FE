import { ApiError } from "@/shared/api/apiError";
import { tr } from "@/shared/i18n";

// 서버 규칙(http·https 주소, 최대 255자)에 더해 도메인 끝(.com 등)이 있어야 열리는 주소로 본다 (QA #306)
const WEB_URL =
  /^https?:\/\/[^\s/?#.:]+(\.[^\s/?#.:]+)*\.([a-z]{2,}|xn--[a-z0-9-]+)(:\d+)?([/?#]\S*)?$/i;
const URL_MAX = 255;

export const PORTFOLIO_URL_ERROR = "https://example.com 처럼 전체 주소를 입력해 주세요";

// 비어 있으면 검사하지 않는다 (SNS·파일 중 하나만 있어도 된다)
export const portfolioUrlError = (value: string) => {
  const url = value.trim();
  if (!url) return undefined;
  return url.length <= URL_MAX && WEB_URL.test(url) ? undefined : tr(PORTFOLIO_URL_ERROR);
};

// 서버 입력 오류('portfolioUrl: …' 같은 필드명·원문)를 지금 언어의 문구로 바꾼다 (QA #299)
const FIELD_MESSAGES: Record<string, string> = {
  portfolioUrl: PORTFOLIO_URL_ERROR,
  snsUrl: "대표 SNS 주소를 확인해 주세요",
};

export const toApplyErrorMessage = (error: unknown) => {
  if (!(error instanceof ApiError) || error.status !== 400) return undefined;
  const data = error.data && typeof error.data === "object" ? Object.keys(error.data) : [];
  const field = Object.keys(FIELD_MESSAGES).find(
    (key) => error.message.includes(key) || data.includes(key),
  );
  if (field) return tr(FIELD_MESSAGES[field]);
  // 그 밖의 필드 오류도 내부 필드명을 보이지 않는다
  return /^[a-zA-Z.[\]0-9]+\s*:/.test(error.message)
    ? tr("입력한 내용을 확인해 주세요")
    : undefined;
};
