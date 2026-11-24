import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import DoorLattice from "@/assets/icons/artist/ship/guide-loading-door.svg";

const BASE_WIDTH = 90;
const BASE_HEIGHT = 114;

export default function LatticeDoor({ scale = 1 }: { scale?: number }) {
  const width = BASE_WIDTH * scale;
  const height = BASE_HEIGHT * scale;
  const shadowWidth = 66 * scale;
  const x = useSharedValue(-shadowWidth);

  useEffect(() => {
    x.value = -shadowWidth;
    x.value = withRepeat(
      withTiming(width, { duration: 1400 + scale * 300, easing: Easing.inOut(Easing.quad) }),
      -1,
    );
  }, [x, shadowWidth, width, scale]);

  const shadowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      style={{ width, height, borderRadius: 2.4 * scale }}
      className="overflow-hidden bg-[#F6F1E4]"
    >
      <Animated.View
        style={[
          {
            position: "absolute",
            top: 45 * scale,
            left: 0,
            width: shadowWidth,
            height: 27 * scale,
            borderRadius: 33 * scale,
            backgroundColor: "rgba(58, 53, 44, 0.16)",
          },
          shadowStyle,
        ]}
      />
      <View style={StyleSheet.absoluteFill}>
        <DoorLattice width={width} height={height} />
      </View>
    </View>
  );
}
