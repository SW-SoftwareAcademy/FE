// 작성 글 번역을 받을 수 있는 조회(GET) 경로. 여기 있는 경로에만 ?lang= 을 붙인다 (서버 12/03 명세)
const ID = "\\d+";

const LANG_PATHS = [
  "/projects",
  `/projects/${ID}`,
  `/projects/${ID}/inquiries`,
  `/projects/inquiries/${ID}`,
  "/projects/inquiries/me",
  `/participations/${ID}/payment`,
  `/participations/${ID}`,
  "/participations/me",
  `/surveys/${ID}`,
  "/support/faqs",
  "/rankings/projects",
  "/rankings/artists",
  `/posts/${ID}`,
  "/posts/feed",
  `/payments/${ID}/receipt`,
  "/members/me/survey-responses",
  "/members/me/proposals",
  "/countries",
  "/artists",
  `/artists/${ID}`,
  `/artists/${ID}/reviews`,
  `/artists/${ID}/posts`,
  `/artists/${ID}/boats`,
  "/artists/me/studio-items",
  "/artists/me/settlements",
  `/artists/me/settlements/${ID}`,
  "/artists/me/proposals",
  `/artists/me/proposals/${ID}`,
  `/artists/me/projects/${ID}`,
  "/artists/me/inquiries",
  `/artists/me/inquiries/${ID}`,
  "/artists/me/dashboard",
  // 약관: 비로그인(가입 화면)도 앱 언어로 (12/04)
  "/terms",
].map((path) => new RegExp(`^/api/v1${path}/?$`));

// 주소(쿼리 · 도메인 제외)가 목록에 있는 GET 요청인지
export const acceptsLangParam = (method: string | undefined, url: string | undefined) => {
  if ((method ?? "get").toLowerCase() !== "get" || !url) return false;
  const path = url.replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0];

  return LANG_PATHS.some((pattern) => pattern.test(path));
};
