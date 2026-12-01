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

// 토큰 재발급까지 실패하면 로그아웃 처리 후 로그인 화면으로
setSessionExpiredHandler(() => {
  clearSession();
  router.replace("/auth/login");
});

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
  const [showSplash, setShowSplash] = useState(() => pathname === "/");
  const finishSplash = useCallback(() => {
    setShowSplash(false);
    const { isLoggedIn, mode } = useSessionStore.getState();
    if (!isLoggedIn) router.replace("/auth/login");
    else if (mode === "artist") router.replace("/artist");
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
        {showSplash && <SplashOverlay onDone={finishSplash} />}
        <LoginGateHost />
        <ToastHost />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
