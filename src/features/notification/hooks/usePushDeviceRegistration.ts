import * as Notifications from "expo-notifications";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { registerPushDevice } from "@/shared/api/generated/notification/notification";
import { getFcmToken, isFirebaseEnabled, subscribeFcmTokenRefresh } from "@/shared/lib/firebase";
import { useNotificationStore } from "@/shared/stores/notificationStore";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 서버는 FCM 등록 토큰만 받는다 (Notion 명세 PUT /notifications/devices)
// iOS 기기 토큰은 APNs 토큰이라 iOS·Android 모두 Firebase Messaging 으로 FCM 토큰을 받는다
const PLATFORM = Platform.OS === "ios" ? "IOS" : "ANDROID";
const CAN_REGISTER = isFirebaseEnabled && Platform.OS !== "web";

// 알림 권한이 있을 때만 토큰을 받는다
const hasPermission = async () => {
  try {
    const { granted } = await Notifications.getPermissionsAsync();
    return granted;
  } catch {
    return false;
  }
};

// 로그인 상태이고 FCM 토큰이 있을 때 서버에 등록한다 (같은 토큰은 한 번만, 토큰이 바뀌면 다시)
export default function usePushDeviceRegistration() {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const permissionEnabled = useNotificationStore((state) => state.enabled);
  const registeredToken = useRef<string>(undefined);

  useEffect(() => {
    if (!isLoggedIn || !CAN_REGISTER) {
      registeredToken.current = undefined;
      return;
    }

    let cancelled = false;
    const register = async (pushToken?: string) => {
      if (cancelled || !pushToken || pushToken === registeredToken.current) return;
      if (!(await hasPermission()) || cancelled) return;
      registeredToken.current = pushToken;
      registerPushDevice({ platform: PLATFORM, pushToken }).catch(() => {
        // 실패하면 다음 기회(재로그인·권한 허용·토큰 변경)에 다시 시도한다
        registeredToken.current = undefined;
      });
    };

    getFcmToken().then(register);
    const unsubscribe = subscribeFcmTokenRefresh(register);

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [isLoggedIn, permissionEnabled]);
}
