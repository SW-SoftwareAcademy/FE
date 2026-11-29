import Constants from "expo-constants";
import { Platform } from "react-native";

export const isFirebaseEnabled = Boolean(Constants.expoConfig?.extra?.hasFirebaseFiles);

// Firebase 설정 파일이 있는 앱(iOS·Android)에서만 FCM 을 쓴다 · 웹·설정 없음은 건너뛴다
const canUseMessaging = isFirebaseEnabled && Platform.OS !== "web";

// 네이티브 모듈이 없는 빌드에서 불러오지 않도록 쓸 때만 가져온다
const loadMessaging = () => import("@react-native-firebase/messaging");

// FCM 등록 토큰 (설정 없음·발급 실패는 undefined) · 알림 권한은 기존 흐름에서 받는다
export const getFcmToken = async () => {
  if (!canUseMessaging) return undefined;

  try {
    const { getMessaging, getToken } = await loadMessaging();
    const token = await getToken(getMessaging());

    return token || undefined;
  } catch {
    return undefined;
  }
};

// 푸시 data (서버: notificationId · type · targetType · targetId)
export type PushData = Record<string, string | object | undefined>;

// 푸시를 눌러 앱이 열리면 알려 준다 (꺼져 있다가 열린 경우 · 백그라운드에서 열린 경우)
export const subscribeNotificationOpened = (listener: (data: PushData) => void) => {
  if (!canUseMessaging) return () => {};

  let unsubscribe: (() => void) | undefined;
  let stopped = false;
  loadMessaging()
    .then(async ({ getMessaging, getInitialNotification, onNotificationOpenedApp }) => {
      if (stopped) return;
      const messaging = getMessaging();
      unsubscribe = onNotificationOpenedApp(messaging, (message) => listener(message.data ?? {}));
      const initial = await getInitialNotification(messaging);
      if (!stopped && initial) listener(initial.data ?? {});
    })
    .catch(() => {});

  return () => {
    stopped = true;
    unsubscribe?.();
  };
};

// FCM 토큰이 바뀌면 알려 준다 · 반환값으로 구독을 끊는다
export const subscribeFcmTokenRefresh = (listener: (token: string) => void) => {
  if (!canUseMessaging) return () => {};

  let unsubscribe: (() => void) | undefined;
  let stopped = false;
  loadMessaging()
    .then(({ getMessaging, onTokenRefresh }) => {
      if (stopped) return;
      unsubscribe = onTokenRefresh(getMessaging(), listener);
    })
    .catch(() => {});

  return () => {
    stopped = true;
    unsubscribe?.();
  };
};
