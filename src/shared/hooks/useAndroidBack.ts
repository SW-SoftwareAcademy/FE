import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { BackHandler, Platform } from "react-native";

// 안드로이드 기기 뒤로 가기를 화면이 직접 처리한다 (이 화면이 보이는 동안, enabled 일 때만).
// 내비게이션까지 뒤로 가기가 가지 않아, 화면 제거 막기(usePreventRemove)와 이중으로 처리되지 않는다
export default function useAndroidBack(enabled: boolean, onBack: () => void) {
  const handler = useRef(onBack);
  useEffect(() => {
    handler.current = onBack;
  });

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android" || !enabled) return undefined;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        handler.current();
        return true;
      });
      return () => subscription.remove();
    }, [enabled]),
  );
}
