import { useEffect } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Text from "@/shared/components/ui/Text";
import { WEB_STATUS_BAR_HEIGHT } from "@/shared/constants/layout";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const TOAST_DURATION = 2500;

export default function ToastHost() {
  const insets = useSafeAreaInsets();
  const { message, actionLabel, onAction, hide } = useToastStore();

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(hide, TOAST_DURATION);

    return () => clearTimeout(timer);
  }, [message, hide]);

  if (!message) return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 top-0 items-center px-5"
      style={{ paddingTop: insets.top + (Platform.OS === "web" ? WEB_STATUS_BAR_HEIGHT : 0) + 8 }}
    >
      <Animated.View
        entering={FadeInUp.duration(200)}
        exiting={FadeOutUp.duration(200)}
        style={{ width: "100%" }}
      >
        <View style={styles.toast}>
          <Text className="font-medium text-[14px]" style={{ color: colors.card }}>
            {message}
          </Text>
          {actionLabel && (
            <Pressable
              onPress={() => {
                onAction?.();
                hide();
              }}
              hitSlop={8}
            >
              <Text className="font-bold text-[14px]" style={{ color: colors.card }}>
                {actionLabel}
              </Text>
            </Pressable>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
