import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg from "react-native-svg";
import HanjiBackground from "@/features/auth/components/HanjiBackground";
import RopeStrand from "@/features/auth/components/RopeStrand";
import SplashLogo from "@/features/auth/components/SplashLogo";
import {
  KNOT_PIECES,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  TIMELINE_MS,
} from "@/features/auth/lib/splashKnot";

const PAPER = "#F7F2E8";
// 마지막 가닥이 풀리는 시점(0.944) 뒤 잠깐 머물렀다가 화면을 걷는다
const KNOT_DONE_MS = TIMELINE_MS * 0.944;
const HOLD_MS = 200;
const FADE_MS = 380;
// 움직임 줄이기 설정이면 풀지 않고 매듭 · 로고를 잠깐 보여 준 뒤 걷는다
const REDUCED_HOLD_MS = 600;

// 앱 시작 스플래시: 한지 바탕 위 장구매듭이 한 가닥씩 풀리고, 로고도 조각조각 사라진 뒤 걷힌다 (Figma 타이밍)
export default function SplashOverlay({
  onCovered,
  onDone,
}: {
  // 화면을 다 덮은 뒤 한 번 (이때 아래 화면을 갈 곳으로 바꿔 둔다)
  onCovered?: () => void;
  onDone: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const scale = Math.max(width / STAGE_WIDTH, height / STAGE_HEIGHT);
  const reduceMotion = useReducedMotion();
  const time = useSharedValue(0);
  const fade = useSharedValue(1);

  useEffect(() => {
    // 첫 그림이 올라간 다음 프레임에 (내비게이션도 준비된 뒤)
    const frame = requestAnimationFrame(() => onCovered?.());
    return () => cancelAnimationFrame(frame);
  }, [onCovered]);

  useEffect(() => {
    if (!reduceMotion) {
      time.value = withTiming(TIMELINE_MS, { duration: TIMELINE_MS, easing: Easing.linear });
    }
    fade.value = withDelay(
      reduceMotion ? REDUCED_HOLD_MS : KNOT_DONE_MS + HOLD_MS,
      withTiming(0, { duration: FADE_MS }, (finished) => {
        if (finished) runOnJS(onDone)();
      }),
    );
  }, [fade, onDone, reduceMotion, time]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.container, containerStyle]}
    >
      <View style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT, transform: [{ scale }] }}>
        <HanjiBackground />
        <Svg
          width={STAGE_WIDTH}
          height={STAGE_HEIGHT}
          viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
          style={StyleSheet.absoluteFill}
        >
          {KNOT_PIECES.map((strand) => (
            <RopeStrand key={strand.id} strand={strand} time={time} />
          ))}
        </Svg>
        <SplashLogo time={time} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 100,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PAPER,
    overflow: "hidden",
  },
});
