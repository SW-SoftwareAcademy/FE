import { useGetNotifications } from "@/shared/api/generated/notification/notification";
import { STALE_TIME } from "@/shared/api/queryClient";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 헤더 종 뱃지용 미읽음 수 (서버 unreadCount)
export const useUnreadNotificationCount = () => {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const { data } = useGetNotifications(
    { page: 0, size: 1 },
    {
      query: {
        enabled: isLoggedIn,
        select: (response) => response.unreadCount ?? 0,
        staleTime: STALE_TIME.short,
      },
    },
  );

  return isLoggedIn ? (data ?? 0) : 0;
};
