// 서버 API 가 없는 목 데이터 키 (작가 목록·검색은 생성된 훅의 키를 쓴다)
export const artistQueryKeys = {
  alert: (keyword: string) => ["artists", "alert", keyword] as const,
};
