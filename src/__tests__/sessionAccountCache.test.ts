import { saveSession } from "@/features/auth/lib/session";
import { queryClient } from "@/shared/api/queryClient";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 세션 파일이 API 클라이언트(MMKV 저장소)를 불러오므로 저장소만 메모리로 바꾼다
jest.mock("@/shared/lib/storage", () => ({
  zustandStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
  tokenStorage: {
    getAccessToken: () => undefined,
    getRefreshToken: () => undefined,
    setTokens: () => undefined,
    clear: () => undefined,
  },
}));

const sessionOf = (memberId: number) => ({
  accessToken: "a",
  refreshToken: "r",
  member: { memberId, memberType: "FAN" as const },
});

const NOTIFICATIONS_KEY = ["/api/v1/notifications", { page: 0, size: 1 }];

describe("계정이 바뀌면 앞 계정 캐시를 비운다 (#135 알림)", () => {
  beforeEach(() => {
    queryClient.clear();
    queryClient.setQueryData(NOTIFICATIONS_KEY, { unreadCount: 3 });
  });
  // 캐시 정리 타이머가 남아 jest 가 끝나지 않게
  afterAll(() => queryClient.clear());

  it("다른 회원으로 로그인하면 알림 목록·배지 캐시를 버린다", () => {
    useSessionStore.setState({ isLoggedIn: true, user: { memberId: 12 } as never });
    saveSession(sessionOf(7), "email");
    expect(queryClient.getQueryData(NOTIFICATIONS_KEY)).toBeUndefined();
  });

  it("비로그인 상태에서 로그인해도 비운다", () => {
    useSessionStore.setState({ isLoggedIn: false, user: undefined });
    saveSession(sessionOf(7), "email");
    expect(queryClient.getQueryData(NOTIFICATIONS_KEY)).toBeUndefined();
  });

  it("같은 회원이 다시 로그인하면 캐시를 유지한다", () => {
    useSessionStore.setState({ isLoggedIn: true, user: { memberId: 12 } as never });
    saveSession(sessionOf(12), "email");
    expect(queryClient.getQueryData(NOTIFICATIONS_KEY)).toEqual({ unreadCount: 3 });
  });
});
