import { useEffect } from "react";
import type { ViewStyle } from "react-native";
import { colors } from "@/shared/theme/colors";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface SkeletonProps {
  width?: ViewStyle["width"];
  height: number;
  radius?: number;
  style?: ViewStyle;
}

export default function Skeleton({ width = "100%", height, radius = 6, style }: SkeletonProps) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.5, { duration: 800 }), -1, true);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: colors.tint },
        style,
        animatedStyle,
      ]}
    />
  );
}
