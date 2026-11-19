import "@/global.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import ToastHost from "@/shared/components/ui/ToastHost";
import { setupForegroundNotification } from "@/shared/lib/notifications";
import { queryClient } from "@/shared/lib/queryClient";
import { WEB_STATUS_BAR_HEIGHT } from "@/shared/constants/layout";
import { fonts } from "@/shared/theme/colors";

SplashScreen.preventAutoHideAsync();
setupForegroundNotification();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.regular]: require("@/assets/fonts/NotoSansKR-Regular.ttf"),
    [fonts.medium]: require("@/assets/fonts/NotoSansKR-Medium.ttf"),
    [fonts.bold]: require("@/assets/fonts/NotoSansKR-Bold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <View
          className="flex-1 bg-paper"
          style={{ paddingTop: Platform.OS === "web" ? WEB_STATUS_BAR_HEIGHT : 0 }}
        >
          <Stack screenOptions={{ headerShown: false }} />
        </View>
        <ToastHost />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
