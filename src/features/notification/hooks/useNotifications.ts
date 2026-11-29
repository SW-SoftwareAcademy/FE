import { toAppNotification } from "@/features/notification/lib/toAppNotification";
import {
  useDeleteAllNotifications,
  useDeleteNotification,
  useGetNotificationsInfinite,
  useReadNotifications,
} from "@/shared/api/generated/notification/notification";
import { DEFAULT_PAGE_SIZE, flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { invalidateApi } from "@/shared/api/queryClient";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 내 알림 목록 (무한 스크롤) · unreadCount 는 페이지와 상관없이 전체 미읽음 수
export default function useNotifications() {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);

  return useGetNotificationsInfinite(
    { size: DEFAULT_PAGE_SIZE },
    {
      query: {
        ...pageInfiniteOptions,
        enabled: isLoggedIn,
        select: (data) => {
          const now = new Date();
          return {
            items: flattenPages<unknown>(data.pages).map((item) => toAppNotification(item, now)),
            unreadCount: data.pages[0]?.unreadCount ?? 0,
          };
        },
      },
    },
  );
}

// 읽음 처리 후 목록·미읽음 수를 다시 불러온다
export const useMarkNotificationsRead = () =>
  useReadNotifications({ mutation: { onSuccess: () => invalidateApi("/api/v1/notifications") } });

// 알림 삭제 (서버는 숨김 처리) 후 목록·미읽음 수를 다시 불러온다
export const useDeleteNotificationItem = () =>
  useDeleteNotification({ mutation: { onSuccess: () => invalidateApi("/api/v1/notifications") } });

export const useClearNotifications = () =>
  useDeleteAllNotifications({
    mutation: { onSuccess: () => invalidateApi("/api/v1/notifications") },
  });
