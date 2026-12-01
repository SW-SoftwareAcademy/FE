import type { ReactNode } from "react";
import { useEffect } from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Cloud1 from "@/assets/icons/main/news/cloud1.svg";
import Cloud2 from "@/assets/icons/main/news/cloud2.svg";
import Cloud3 from "@/assets/icons/main/news/cloud3.svg";
import {
  BELL,
  BELL_HOOK,
  Eave,
  Mountains,
  PEAK,
  RingMarks,
  Sky,
  STAGE,
  SUN,
  Sun,
  WindBell,
} from "@/features/news/components/bannerArt";
import {
  TIGER_BOX,
  TIGER_PIVOT,
  TigerArm,
  TigerBody,
  TigerEyes,
  TigerHead,
  TigerTail,
} from "@/features/news/components/tigerArt";
import { bellAngle, CYCLE, ringPulse, tigerRig } from "@/features/news/lib/bannerMotion";
import Text from "@/shared/components/ui/Text";

// 배치는 모두 엽서 좌표 (bannerArt STAGE). 움직임 곡선(bannerMotion)은 옛 무대 390 기준 값이라 UNIT 을 곱한다
const UNIT = STAGE.width / 390;
// 호랑이: 가운데 봉우리 꼭대기에 서서, 앞발을 들면 풍경 물고기 꼬리에 닿는다
const TIGER_SCALE = 1.9;
const TIGER = {
  left: 333,
  top: PEAK.y - (TIGER_PIVOT.feet.y + 1) * TIGER_SCALE,
};
// Figma cloud1~3 (원래 크기 × 배율), 엽서 자리 · 흐르는 폭 · 한 번 오가는 시간
const CLOUDS = [
  { Art: Cloud1, w: 321, h: 124, scale: 0.85, left: -30, top: 232, sway: 12, period: 9000 },
  { Art: Cloud2, w: 420, h: 159, scale: 0.55, left: 95, top: 148, sway: 10, period: 11000 },
  { Art: Cloud3, w: 236, h: 97, scale: 0.58, left: 553, top: 95, sway: 12, period: 13000 },
  { Art: Cloud3, w: 236, h: 97, scale: 0.32, left: 283, top: 213, sway: 8, period: 9900 },
];
const HILL_CLOUD = {
  Art: Cloud3,
  w: 236,
  h: 97,
  scale: 0.42,
  left: 70,
  top: 772,
  sway: 8,
  period: 11700,
};
// 구름 시계 한 바퀴 (각 구름 주기의 공배수에 가깝게 길게)
const CLOUD_LOOP = 9000 * 11 * 13;

function Place({
  left,
  top,
  width,
  height,
  style,
  children,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  style?: object;
  children: ReactNode;
}) {
  return (
    <Animated.View style={[{ position: "absolute", left, top, width, height }, style]}>
      {children}
    </Animated.View>
  );
}

function DriftingCloud({
  cloud,
  clock,
  s,
}: {
  cloud: (typeof CLOUDS)[number];
  clock: { value: number };
  s: number;
}) {
  const { Art, w, h, scale, left, top, sway, period } = cloud;
  // 사인 곡선으로 천천히 오가 되돌아오는 순간에도 덜컥임이 없다
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.sin((clock.value / period) * Math.PI * 2) * sway * s }],
  }));
  return (
    <Place
      left={left * s}
      top={(top - STAGE.top) * s}
      width={w * scale * s}
      height={h * scale * s}
      style={style}
    >
      <Art width={w * scale * s} height={h * scale * s} />
    </Place>
  );
}

// 소식 탭 맨 위 배너 (Figma 'f레퍼런스 화면' 참고): 해 · 흐르는 구름 · 단청 처마에 달린 풍경,
// 부위별로 그린 호랑이가 앞발로 풍경 물고기를 치며 논다. 시계 하나에서 곡선으로 계산해 스플래시처럼 자연스럽게
export default function NewsBanner({ message }: { message?: string }) {
  const { width } = useWindowDimensions();
  const s = width / STAGE.width;
  const reduceMotion = useReducedMotion();
  const clock = useSharedValue(0);
  const cloudClock = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    clock.value = withRepeat(
      withTiming(CYCLE, { duration: CYCLE, easing: Easing.linear }),
      -1,
      false,
    );
    cloudClock.value = withRepeat(
      withTiming(CLOUD_LOOP, { duration: CLOUD_LOOP, easing: Easing.linear }),
      -1,
      false,
    );
  }, [clock, cloudClock, reduceMotion]);

  const sunStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + Math.sin((cloudClock.value / 4500) * Math.PI * 2) * 0.02 }],
  }));
  const bellStyle = useAnimatedStyle(() => ({
    transformOrigin: `${(BELL.hookX / BELL.width) * 100}% 0%`,
    transform: [{ rotate: `${bellAngle(clock.value)}deg` }],
  }));
  const ringStyle = useAnimatedStyle(() => {
    const pulse = ringPulse(clock.value);
    return { opacity: pulse.opacity, transform: [{ scale: pulse.scale }] };
  });
  // 호랑이 부위별 움직임 (회전 중심은 각 부위의 관절 자리)
  const origin = (p: { x: number; y: number }) =>
    `${(p.x / TIGER_BOX.width) * 100}% ${(p.y / TIGER_BOX.height) * 100}%`;
  const tigerRoot = useAnimatedStyle(() => {
    const r = tigerRig(clock.value);
    return {
      transformOrigin: origin(TIGER_PIVOT.feet),
      transform: [
        { translateY: r.hop * UNIT * s },
        { rotate: `${r.lean}deg` },
        { scaleX: r.scaleX },
        { scaleY: r.scaleY },
      ],
    };
  });
  const tailStyle = useAnimatedStyle(() => ({
    transformOrigin: origin(TIGER_PIVOT.tail),
    transform: [{ rotate: `${tigerRig(clock.value).tail}deg` }],
  }));
  const headStyle = useAnimatedStyle(() => ({
    transformOrigin: origin(TIGER_PIVOT.neck),
    transform: [{ rotate: `${tigerRig(clock.value).head}deg` }],
  }));
  const eyeStyle = useAnimatedStyle(() => ({
    transformOrigin: `50% ${(48 / TIGER_BOX.height) * 100}%`,
    transform: [{ scaleY: tigerRig(clock.value).blink }],
  }));
  const swatArmStyle = useAnimatedStyle(() => ({
    transformOrigin: origin(TIGER_PIVOT.swatShoulder),
    transform: [{ rotate: `${tigerRig(clock.value).swatArm}deg` }],
  }));
  const restArmStyle = useAnimatedStyle(() => ({
    transformOrigin: origin(TIGER_PIVOT.restShoulder),
    transform: [{ rotate: `${tigerRig(clock.value).restArm}deg` }],
  }));

  const tigerW = TIGER_BOX.width * TIGER_SCALE * s;
  const tigerH = TIGER_BOX.height * TIGER_SCALE * s;
  const at = (x: number, y: number) => ({ left: x * s, top: (y - STAGE.top) * s });
  const full = { position: "absolute" as const, left: 0, top: 0 };
  const fill = { position: "absolute" as const, left: 0, top: 0, width: tigerW, height: tigerH };

  return (
    <View
      style={{ width, height: STAGE.height * s, overflow: "hidden" }}
      accessibilityLabel={message}
    >
      <View style={full}>
        <Sky width={width} />
      </View>
      <Place
        {...at(SUN.x - SUN.r, SUN.y - SUN.r)}
        width={SUN.r * 2 * s}
        height={SUN.r * 2 * s}
        style={sunStyle}
      >
        <Sun size={SUN.r * 2 * s} />
      </Place>
      {CLOUDS.map((cloud) => (
        <DriftingCloud key={cloud.period} cloud={cloud} clock={cloudClock} s={s} />
      ))}
      <View style={full}>
        <Mountains width={width} />
      </View>
      <DriftingCloud cloud={HILL_CLOUD} clock={cloudClock} s={s} />
      <View style={full}>
        <Eave width={width} />
      </View>
      <Place
        {...at(BELL_HOOK.x - BELL.hookX, BELL_HOOK.y)}
        width={BELL.width * s}
        height={BELL.height * s}
        style={bellStyle}
      >
        <WindBell width={BELL.width * s} />
      </Place>
      <Place
        {...at(BELL_HOOK.x - 110, BELL_HOOK.y + 170)}
        width={56 * s}
        height={56 * s}
        style={ringStyle}
      >
        <RingMarks size={56 * s} />
      </Place>
      {/* 호랑이: 꼬리 · 몸 · 쉬는 팔 · 머리(눈) · 치는 팔 순서로 겹친다 */}
      <Place {...at(TIGER.left, TIGER.top)} width={tigerW} height={tigerH} style={tigerRoot}>
        <Animated.View style={[fill, tailStyle]}>
          <TigerTail size={tigerW} />
        </Animated.View>
        <View style={fill}>
          <TigerBody size={tigerW} />
        </View>
        <Animated.View style={[fill, restArmStyle]}>
          <TigerArm size={tigerW} side="rest" />
        </Animated.View>
        <Animated.View style={[fill, headStyle]}>
          <TigerHead size={tigerW} />
          <Animated.View style={[fill, eyeStyle]}>
            <TigerEyes size={tigerW} />
          </Animated.View>
        </Animated.View>
        <Animated.View style={[fill, swatArmStyle]}>
          <TigerArm size={tigerW} side="swat" />
        </Animated.View>
      </Place>
      {/* 안내 문구 (팔로우한 작가가 없을 때): 엽서의 'Korea' 글자 자리, 오른쪽 정렬 */}
      {message && (
        <View
          className="absolute"
          style={{ right: 40 * s, top: (742 - STAGE.top) * s, maxWidth: 124 }}
        >
          <Text
            className="text-right font-bold text-[13px] leading-[19px] text-ink"
            lineBreakStrategyIOS="hangul-word"
            style={{ wordBreak: "keep-all" } as object}
          >
            {message}
          </Text>
        </View>
      )}
    </View>
  );
}
