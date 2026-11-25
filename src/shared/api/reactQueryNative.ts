import { focusManager, onlineManager } from "@tanstack/react-query";
import * as Network from "expo-network";
import { AppState, Platform } from "react-native";

// 앱이 백그라운드에 있는 동안은 다시 불러오지 않고, 앞으로 돌아올 때만 오래된 데이터를 갱신한다
// 오프라인 동안 쌓인 요청은 멈춰 두었다가 연결되면 이어서 보낸다 (웹은 브라우저 기본 동작 사용)
export const setupReactQueryNative = () => {
  if (Platform.OS === "web") return;

  AppState.addEventListener("change", (status) => {
    focusManager.setFocused(status === "active");
  });

  onlineManager.setEventListener((setOnline) => {
    const subscription = Network.addNetworkStateListener((state) => {
      setOnline(state.isConnected !== false);
    });

    return () => subscription.remove();
  });
};
