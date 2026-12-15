import "@/global.css";
import "@/shared/i18n";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { router, Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import LoginGateHost from "@/features/auth/components/LoginGateHost";
import SplashOverlay from "@/features/auth/components/SplashOverlay";
import { goGuestHome } from "@/features/auth/lib/goGuestHome";
import { clearSession } from "@/features/auth/lib/session";
import usePushDeviceRegistration from "@/features/notification/hooks/usePushDeviceRegistration";
import usePushNavigation from "@/features/notification/hooks/usePushNavigation";
import ToastHost from "@/shared/components/ui/ToastHost";
import useAppLanguage from "@/shared/i18n/useAppLanguage";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { setupForegroundNotification } from "@/shared/lib/notifications";
import { installWebDragScroll } from "@/shared/lib/webDragScroll";
import { setSessionExpiredHandler } from "@/shared/api/client";
import { queryClient } from "@/shared/api/queryClient";
import { setupReactQueryNative } from "@/shared/api/reactQueryNative";
import { WEB_STATUS_BAR_HEIGHT } from "@/shared/constants/layout";
import { fonts } from "@/shared/theme/colors";

SplashScreen.preventAutoHideAsync();
setupForegroundNotification();
setupReactQueryNative();
installWebDragScroll();

// 토큰 재발급까지 실패하면 로그아웃 처리 후 홈으로 (비로그인으로 둘러보고, 필요할 때 로그인 안내)
setSessionExpiredHandler(() => {
  clearSession();
  goGuestHome();
});

// 스플래시 진행 상태 (레이아웃이 다시 만들어져도 유지)
const splashState = { active: false, routed: false, done: false };

// 회원 언어를 조회하므로 QueryClientProvider 안쪽에서 맞춘다
function LanguageSync() {
  useAppLanguage();
  return null;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.regular]: require("@/assets/fonts/NotoSansKR-Regular.ttf"),
    [fonts.medium]: require("@/assets/fonts/NotoSansKR-Medium.ttf"),
    [fonts.bold]: require("@/assets/fonts/NotoSansKR-Bold.ttf"),
  });

  usePushDeviceRegistration();
  usePushNavigation();

  const pathname = usePathname();
  const [showSplash, setShowSplash] = useState(() => {
    // 앱을 '/' 로 열 때 한 번만. 화면을 미리 바꾸는 동안 레이아웃이 다시 그려져도 이어서 보이게 바깥에 기억한다
    if (splashState.done) return false;
    if (!splashState.active) splashState.active = pathname === "/";
    return splashState.active;
  });
  const finishSplash = useCallback(() => {
    splashState.done = true;
    setShowSplash(false);
  }, []);

  // 스플래시 뒤에는 로그인 없이도 홈으로 들어간다 (로그인이 필요한 동작을 누르면 로그인 안내 팝업).
  // 작가 모드로 쓰던 회원만, 스플래시가 덮고 있는 동안 작가 홈으로 미리 바꿔 둔다 (걷힐 때 팬 홈이 비치지 않게)
  const routeUnderSplash = useCallback(() => {
    if (splashState.routed) return;
    splashState.routed = true;
    const { isLoggedIn, mode } = useSessionStore.getState();
    if (isLoggedIn && mode === "artist") router.replace("/artist");
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <LanguageSync />
        <StatusBar style="dark" />
        <View
          className="flex-1 bg-paper"
          style={{ paddingTop: Platform.OS === "web" ? WEB_STATUS_BAR_HEIGHT : 0 }}
        >
          <Stack screenOptions={{ headerShown: false }} />
        </View>
        {showSplash && <SplashOverlay onCovered={routeUnderSplash} onDone={finishSplash} />}
        <LoginGateHost />
        <ToastHost />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
