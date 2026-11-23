import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import CenterOne from "@/assets/icons/start/splash/center-1.svg";
import CenterTwo from "@/assets/icons/start/splash/center-2.svg";
import CenterThree from "@/assets/icons/start/splash/center-3.svg";
import LineBottomLeft from "@/assets/icons/start/splash/line-bottom-left.svg";
import LineBottomRight from "@/assets/icons/start/splash/line-bottom-right.svg";
import LineTopLeft from "@/assets/icons/start/splash/line-top-left.svg";
import LineTopRight from "@/assets/icons/start/splash/line-top-right.svg";
import LoopLeftBottom from "@/assets/icons/start/splash/loop-left-bottom.svg";
import LoopLeftEnd from "@/assets/icons/start/splash/loop-left-end.svg";
import LoopLeftTop from "@/assets/icons/start/splash/loop-left-top.svg";
import LoopRightBottom from "@/assets/icons/start/splash/loop-right-bottom.svg";
import LoopRightEnd from "@/assets/icons/start/splash/loop-right-end.svg";
import LoopRightTop from "@/assets/icons/start/splash/loop-right-top.svg";
import LogoIcon from "@/assets/icons/common/logo.svg";

const STAGE_WIDTH = 390;
const STAGE_HEIGHT = 844;
const BACKGROUND = "#F7F2E8";
const STEP_MS = 380;
const EASE = Easing.out(Easing.cubic);

type Motion = { delay: number; x?: number; y?: number; scale?: number };

function Piece({ motion, children }: { motion: Motion; children: React.ReactNode }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(motion.delay, withTiming(1, { duration: STEP_MS, easing: EASE }));
  }, [motion.delay, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: (motion.x ?? 0) * progress.value },
      { translateY: (motion.y ?? 0) * progress.value },
      { scale: 1 - (1 - (motion.scale ?? 1)) * progress.value },
    ],
  }));

  return <Animated.View style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

const svg = (Component: typeof CenterOne, height = STAGE_HEIGHT, top = 0) => (
  <Component width={STAGE_WIDTH} height={height} style={{ position: "absolute", top }} />
);

export default function SplashOverlay({ onDone }: { onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const scale = Math.max(width / STAGE_WIDTH, height / STAGE_HEIGHT);
  const fade = useSharedValue(1);
  const logo = useSharedValue(1);

  useEffect(() => {
    logo.value = withDelay(STEP_MS * 5, withTiming(0, { duration: STEP_MS }));
    fade.value = withDelay(
      STEP_MS * 6,
      withTiming(0, { duration: STEP_MS }, (finished) => {
        if (finished) runOnJS(onDone)();
      }),
    );
  }, [fade, logo, onDone]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: fade.value }));
  const logoStyle = useAnimatedStyle(() => ({ opacity: logo.value }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.container, containerStyle]}
    >
      <View
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: [{ scale }],
        }}
      >
        <View style={styles.glow} />
        <Piece motion={{ delay: STEP_MS, y: 160 }}>
          {svg(LineBottomLeft)}
          {svg(LineBottomRight, 889.5)}
        </Piece>
        <Piece motion={{ delay: STEP_MS * 1.6, y: -160 }}>
          {svg(LineTopLeft, 856.5, -12.5)}
          {svg(LineTopRight, 903, -12.5)}
        </Piece>
        <Piece motion={{ delay: STEP_MS * 2.4, x: -90 }}>
          {svg(LoopLeftTop)}
          {svg(LoopLeftEnd)}
          {svg(LoopLeftBottom)}
        </Piece>
        <Piece motion={{ delay: STEP_MS * 2.4, x: 90 }}>
          {svg(LoopRightTop)}
          {svg(LoopRightEnd)}
          {svg(LoopRightBottom)}
        </Piece>
        <Piece motion={{ delay: STEP_MS * 3.4, scale: 0.4 }}>
          {svg(CenterOne)}
          {svg(CenterTwo)}
          {svg(CenterThree)}
        </Piece>
        <Animated.View style={[styles.logo, logoStyle]}>
          <LogoIcon width={300} height={60} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 100,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BACKGROUND,
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    left: 45,
    top: 190,
    width: 300,
    height: 280,
    borderRadius: 150,
    backgroundColor: "rgba(209, 164, 84, 0.06)",
  },
  logo: { position: "absolute", left: 45, top: 506 },
});
