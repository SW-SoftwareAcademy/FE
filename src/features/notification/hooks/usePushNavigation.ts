// 푸시 알림을 누르면 대상 화면으로 이동한다 (대상이 없거나 앱에 화면이 없으면 알림 목록)
import { router } from "expo-router";
import { useEffect } from "react";
import { pushHref } from "@/features/notification/lib/toAppNotification";
import { subscribeNotificationOpened } from "@/shared/lib/firebase";
import { useSessionStore } from "@/shared/stores/sessionStore";

export default function usePushNavigation() {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);

  useEffect(() => {
    if (!isLoggedIn) return;
    return subscribeNotificationOpened((data) => router.push(pushHref(data)));
  }, [isLoggedIn]);
}
