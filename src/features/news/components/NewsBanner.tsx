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
  HillFiller,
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
const MAX_HEIGHT = 520;
// 호랑이: 가운데 봉우리 꼭대기에 서서, 앞발을 들면 풍경 물고기 꼬리에 닿는다
const TIGER_SCALE = 1.9;
const TIGER = {
  left: 333,
  top: PEAK.y - (TIGER_PIVOT.feet.y + 1) * TIGER_SCALE,
};
// Figma cloud1~3 (원래 크기 × 배율), 엽서 자리 · 흐르는 폭 · 한 번 오가는 시간
const CLOUDS = [
  { Art: Cloud1, w: 321, h: 124, scale: 1.15, left: -50, top: 225, sway: 14, period: 9000 },
  { Art: Cloud2, w: 420, h: 159, scale: 0.78, left: 55, top: 128, sway: 12, period: 11000 },
  { Art: Cloud3, w: 236, h: 97, scale: 0.9, left: 500, top: 70, sway: 14, period: 13000 },
];
// 호랑이 부위 회전 중심 (상자 기준 %). 애니메이션 스타일(UI 스레드) 안에서 일반 함수를 부르면
// 안드로이드에서 앱이 꺼지므로 미리 문자열로 만들어 둔다
const originOf = (p: { x: number; y: number }) =>
  `${(p.x / TIGER_BOX.width) * 100}% ${(p.y / TIGER_BOX.height) * 100}%`;
const ORIGIN = {
  feet: originOf(TIGER_PIVOT.feet),
  tail: originOf(TIGER_PIVOT.tail),
  neck: originOf(TIGER_PIVOT.neck),
  swatShoulder: originOf(TIGER_PIVOT.swatShoulder),
  restShoulder: originOf(TIGER_PIVOT.restShoulder),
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
  // 넓은 화면(웹 PC)에서도 배너가 화면을 넘지 않게 높이에 상한을 두고, 그림은 오른쪽에 붙여 처마가 화면 끝까지 이어지고, 왼쪽은 하늘 · 산 띠로 채운다
  const stageW = Math.min(width, (MAX_HEIGHT * STAGE.width) / STAGE.height);
  const s = stageW / STAGE.width;
  const bannerH = STAGE.height * s;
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
  // 호랑이 부위별 움직임 (회전 중심은 각 부위의 관절 자리, ORIGIN)
  const tigerRoot = useAnimatedStyle(() => {
    const r = tigerRig(clock.value);
    return {
      transformOrigin: ORIGIN.feet,
      transform: [
        { translateY: r.hop * UNIT * s },
        { rotate: `${r.lean}deg` },
        { scaleX: r.scaleX },
        { scaleY: r.scaleY },
      ],
    };
  });
  const tailStyle = useAnimatedStyle(() => ({
    transformOrigin: ORIGIN.tail,
    transform: [{ rotate: `${tigerRig(clock.value).tail}deg` }],
  }));
  const headStyle = useAnimatedStyle(() => ({
    transformOrigin: ORIGIN.neck,
    transform: [{ rotate: `${tigerRig(clock.value).head}deg` }],
  }));
  const eyeStyle = useAnimatedStyle(() => ({
    transformOrigin: `50% ${(48 / TIGER_BOX.height) * 100}%`,
    transform: [{ scaleY: tigerRig(clock.value).blink }],
  }));
  const swatArmStyle = useAnimatedStyle(() => ({
    transformOrigin: ORIGIN.swatShoulder,
    transform: [{ rotate: `${tigerRig(clock.value).swatArm}deg` }],
  }));
  const restArmStyle = useAnimatedStyle(() => ({
    transformOrigin: ORIGIN.restShoulder,
    transform: [{ rotate: `${tigerRig(clock.value).restArm}deg` }],
  }));

  const tigerW = TIGER_BOX.width * TIGER_SCALE * s;
  const tigerH = TIGER_BOX.height * TIGER_SCALE * s;
  const at = (x: number, y: number) => ({ left: x * s, top: (y - STAGE.top) * s });
  const full = { position: "absolute" as const, left: 0, top: 0 };
  const fill = { position: "absolute" as const, left: 0, top: 0, width: tigerW, height: tigerH };

  return (
    <View style={{ width, height: bannerH, overflow: "hidden" }} accessibilityLabel={message}>
      <View style={full}>
        <Sky width={width} height={bannerH} />
      </View>
      {width > stageW && (
        <View style={full}>
          <HillFiller width={width - stageW + 1} span={(width - stageW + 1) / s} />
        </View>
      )}
      <View
        style={{
          position: "absolute",
          left: width - stageW,
          top: 0,
          width: stageW,
          height: bannerH,
        }}
      >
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
          <Mountains width={stageW} />
        </View>
        <View style={full}>
          <Eave width={stageW} />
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
        {/* 안내 문구 (팔로우한 작가가 없을 때): 풍경 왼쪽 빈 하늘, 왼쪽 정렬 */}
        {message && (
          <View
            className="absolute"
            style={{ left: 36 * s, top: (600 - STAGE.top) * s, maxWidth: 124 }}
          >
            <Text
              className="font-bold text-[13px] leading-[19px] text-ink"
              lineBreakStrategyIOS="hangul-word"
              style={{ wordBreak: "keep-all" } as object}
            >
              {message}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
