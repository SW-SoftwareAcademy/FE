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
import BannerMountain from "@/assets/icons/main/news/banner-mountain.svg";
import BannerSky from "@/assets/icons/main/news/banner-sky.svg";
import Cloud1 from "@/assets/icons/main/news/cloud1.svg";
import Cloud2 from "@/assets/icons/main/news/cloud2.svg";
import Cloud3 from "@/assets/icons/main/news/cloud3.svg";
import { BELL, Eave, RingMarks, STAGE, Sun, WindBell } from "@/features/news/components/bannerArt";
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

// 배치 (무대 390×280 기준). 산은 Figma 산(342×228)을 줄여 아래에 깐다
const MOUNTAIN = { width: 342 * 0.7, height: 228 * 0.7, top: 130, lefts: [175, -70] };
const BELL_HOOK = { x: 196, y: 153 };
// 호랑이는 앞발을 들면 풍경 물고기에 닿는 자리에 선다 (무대 좌표, 배율)
const TIGER = { left: 186, top: 160, scale: 0.75 };
// Figma cloud1~3 (원래 크기 × 배율) · 흐르는 폭 · 한 번 오가는 시간
const CLOUDS = [
  { Art: Cloud2, w: 420, h: 159, scale: 0.36, left: -6, top: 64, sway: 9, period: 9000 },
  { Art: Cloud1, w: 321, h: 124, scale: 0.28, left: 246, top: 8, sway: 7, period: 11000 },
  { Art: Cloud3, w: 236, h: 97, scale: 0.26, left: 18, top: 150, sway: 5, period: 13000 },
];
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
    <Place left={left * s} top={top * s} width={w * scale * s} height={h * scale * s} style={style}>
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
    transformOrigin: "50% 0%",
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
        { translateY: r.hop * s },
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

  const tigerW = TIGER_BOX.width * TIGER.scale * s;
  const tigerH = TIGER_BOX.height * TIGER.scale * s;
  const fill = { position: "absolute" as const, left: 0, top: 0, width: tigerW, height: tigerH };

  return (
    <View
      style={{ width, height: STAGE.height * s, overflow: "hidden" }}
      accessibilityLabel={message}
    >
      <BannerSky
        width={width}
        height={STAGE.height * s}
        preserveAspectRatio="none"
        style={{ position: "absolute", left: 0, top: 0 }}
      />
      <Place left={34 * s} top={28 * s} width={62 * s} height={62 * s} style={sunStyle}>
        <Sun size={62 * s} />
      </Place>
      {MOUNTAIN.lefts.map((left) => (
        <BannerMountain
          key={left}
          width={MOUNTAIN.width * s}
          height={MOUNTAIN.height * s}
          style={{ position: "absolute", left: left * s, top: MOUNTAIN.top * s }}
        />
      ))}
      {CLOUDS.map((cloud) => (
        <DriftingCloud key={cloud.period} cloud={cloud} clock={cloudClock} s={s} />
      ))}
      <View style={{ position: "absolute", left: 0, top: 0 }}>
        <Eave width={width} />
      </View>
      <Place
        left={(BELL_HOOK.x - BELL.width / 2) * s}
        top={BELL_HOOK.y * s}
        width={BELL.width * s}
        height={BELL.height * s}
        style={bellStyle}
      >
        <View style={{ transform: [{ scale: s }], transformOrigin: "0% 0%" }}>
          <WindBell />
        </View>
      </Place>
      <Place
        left={(BELL_HOOK.x - 44) * s}
        top={(BELL_HOOK.y + 14) * s}
        width={30 * s}
        height={30 * s}
        style={ringStyle}
      >
        <RingMarks size={30 * s} />
      </Place>
      {/* 호랑이: 꼬리 · 몸 · 쉬는 팔 · 머리(눈) · 치는 팔 순서로 겹친다 */}
      <Place
        left={TIGER.left * s}
        top={TIGER.top * s}
        width={tigerW}
        height={tigerH}
        style={tigerRoot}
      >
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
      {/* 안내 문구 (팔로우한 작가가 없을 때) */}
      {message && (
        <View
          className="absolute rounded-2xl bg-paper/90 px-3.5 py-2"
          style={{ left: 14 * s, bottom: 14 * s, maxWidth: 160 * s }}
        >
          <Text className="font-bold text-[13px] leading-[19px] text-ink">{message}</Text>
        </View>
      )}
    </View>
  );
}
