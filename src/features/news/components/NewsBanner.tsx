import { Image } from "expo-image";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import BannerMountain from "@/assets/icons/main/news/banner-mountain.svg";
import BannerSky from "@/assets/icons/main/news/banner-sky.svg";
import {
  BELL,
  Eave,
  RingMarks,
  STAGE,
  Sun,
  SwirlCloud,
  WindBell,
} from "@/features/news/components/bannerArt";
import Text from "@/shared/components/ui/Text";

const tiger = require("@/assets/images/main/news/empty-tiger.webp");

// 배치 (무대 390×280 기준). 산은 Figma 산(342×228)을 줄여 아래에 깐다
const MOUNTAIN = { width: 342 * 0.7, height: 228 * 0.7, top: 130, lefts: [175, -70] };
const BELL_HOOK = { x: 215, y: 150 };
const TIGER = { size: 90, left: 172, bottom: 4 };

// 호랑이가 한 번 뛰어 물고기를 치는 주기 (호랑이 · 풍경 · 울림이 같은 주기라 박자가 맞는다)
const CYCLE = 3200;
const HIT_AT = 1150;
const soft = Easing.inOut(Easing.quad);

const timing = (to: number, duration: number, easing = soft) =>
  withTiming(to, { duration, easing });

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

// 소식 탭 맨 위 배너: 해 · 흐르는 구름 · 단청 처마에 달린 풍경, 호랑이가 뛰어올라 풍경 물고기를 치며 논다
export default function NewsBanner({ message }: { message?: string }) {
  const { width } = useWindowDimensions();
  const s = width / STAGE.width;
  const reduceMotion = useReducedMotion();

  const drift = useSharedValue(0);
  const sunGlow = useSharedValue(0);
  const jump = useSharedValue(0);
  const crouch = useSharedValue(0);
  const swing = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    drift.value = withRepeat(timing(1, 6000), -1, true);
    sunGlow.value = withRepeat(timing(1, 2600), -1, true);
    // 호랑이: 쉬기 → 뛰어올라 치기 → 내려오기 → 쉬기 (합 CYCLE)
    jump.value = withRepeat(
      withSequence(
        timing(0, 900),
        timing(-16, 250, Easing.out(Easing.quad)),
        timing(0, 300, Easing.in(Easing.quad)),
        timing(0, CYCLE - 1450),
      ),
      -1,
    );
    // 웅크렸다가 늘어나며 뛰고, 착지할 때 살짝 눌린다
    crouch.value = withRepeat(
      withSequence(
        timing(0, 600),
        timing(1, 300),
        timing(-0.6, 250),
        timing(0, 300),
        timing(0.5, 120),
        timing(0, 200),
        timing(0, CYCLE - 1770),
      ),
      -1,
    );
    // 풍경: 맞는 순간 크게 흔들렸다가 잦아든다
    swing.value = withRepeat(
      withSequence(
        timing(0, HIT_AT),
        timing(20, 150, Easing.out(Easing.quad)),
        timing(-14, 350),
        timing(9, 300),
        timing(-4, 250),
        timing(0, 300),
        timing(0, CYCLE - HIT_AT - 1350),
      ),
      -1,
    );
    ring.value = withRepeat(
      withSequence(
        timing(0, HIT_AT),
        timing(1, 120),
        timing(0, 500),
        timing(0, CYCLE - HIT_AT - 620),
      ),
      -1,
    );
  }, [crouch, drift, jump, reduceMotion, ring, sunGlow, swing]);

  const bigCloud = useAnimatedStyle(() => ({ transform: [{ translateX: drift.value * 10 * s }] }));
  const smallCloud = useAnimatedStyle(() => ({
    transform: [{ translateX: -drift.value * 8 * s }],
  }));
  const sunStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + sunGlow.value * 0.04 }, { translateY: -sunGlow.value * 2 * s }],
  }));
  const bellStyle = useAnimatedStyle(() => ({
    transformOrigin: "50% 0%",
    transform: [{ rotate: `${swing.value}deg` }],
  }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: ring.value }));
  const tigerStyle = useAnimatedStyle(() => ({
    transformOrigin: "50% 100%",
    transform: [
      { translateY: jump.value * s },
      { rotate: `${jump.value * 0.5}deg` },
      { scaleY: 1 - crouch.value * 0.08 },
      { scaleX: 1 + crouch.value * 0.05 },
    ],
  }));

  const tigerTop = STAGE.height - TIGER.size - TIGER.bottom;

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
      <Place left={30 * s} top={26 * s} width={64 * s} height={64 * s} style={sunStyle}>
        <Sun size={64 * s} />
      </Place>
      <Place left={0} top={62 * s} width={150 * s} height={63 * s} style={bigCloud}>
        <SwirlCloud width={150 * s} />
      </Place>
      <Place left={236 * s} top={6 * s} width={72 * s} height={30 * s} style={smallCloud}>
        <SwirlCloud width={72 * s} />
      </Place>
      {MOUNTAIN.lefts.map((left) => (
        <BannerMountain
          key={left}
          width={MOUNTAIN.width * s}
          height={MOUNTAIN.height * s}
          style={{ position: "absolute", left: left * s, top: MOUNTAIN.top * s }}
        />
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
      <Place
        left={TIGER.left * s}
        top={tigerTop * s}
        width={TIGER.size * s}
        height={TIGER.size * s}
        style={tigerStyle}
      >
        <Image source={tiger} style={{ width: "100%", height: "100%" }} contentFit="contain" />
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
