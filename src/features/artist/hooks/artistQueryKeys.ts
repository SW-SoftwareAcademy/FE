// 작가 기다리기 키. waiting 은 회원마다 달라서 회원 id 를 함께 둔다
// (작가 목록·검색은 생성된 훅의 키를 쓴다)
export const artistQueryKeys = {
  alertAll: ["/api/v1/artist-waits"] as const,
  alert: (keyword: string, memberId?: number) =>
    ["/api/v1/artist-waits", keyword, memberId ?? "guest"] as const,
};
