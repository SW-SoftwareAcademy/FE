import { memo, useMemo } from "react";
import Animated, { Easing, type SharedValue, useAnimatedProps } from "react-native-reanimated";
import { G, Path } from "react-native-svg";
import {
  KNOT_COLORS,
  type KnotEase,
  type KnotStrand,
  offsetPolyline,
  polylineLength,
  samplePath,
  segmentsPath,
  TIMELINE_MS,
  toPathData,
  trimDash,
  twistSegments,
  visibleRange,
} from "@/features/auth/lib/splashKnot";

const AnimatedPath = Animated.createAnimatedComponent(Path);

// motion.dev 기본 이징 (easeIn = cubic-bezier(.42,0,1,1) …)
const EASING: Record<KnotEase, (x: number) => number> = {
  linear: (x) => {
    "worklet";
    return x;
  },
  easeIn: Easing.bezierFn(0.42, 0, 1, 1),
  easeOut: Easing.bezierFn(0, 0, 0.58, 1),
  easeInOut: Easing.bezierFn(0.42, 0, 0.58, 1),
};

// 꼬인 끈 질감 (너무 사실적이지 않게): 바닥 그림자 · 어두운 테두리 · 끈 바탕 · 비스듬한 꼬임 홈 · 홈 옆 밝은 결 · 윗면 윤기 한 줄
type Stroke = { stroke: string; width: number; opacity: number };
type TrimLayer = Stroke & {
  kind: "trim";
  key: string;
  d: string;
  length: number;
  dx?: number;
  dy?: number;
};
type TwistLayer = Stroke & { kind: "twist"; key: string; segments: number[] };
type Layer = TrimLayer | TwistLayer;

const buildLayers = (strand: KnotStrand): Layer[] => {
  const colors = KNOT_COLORS[strand.color];
  const w = strand.width;
  const center = samplePath(strand.d, strand.x, strand.y, 1);
  const sheen = offsetPolyline(center, -w * 0.26);
  const centerD = toPathData(center);
  const centerLength = polylineLength(center);
  // 꼬임 간격 · 기울기는 끈 굵기에 맞춘다
  const twist = { period: w * 0.52, slant: w * 0.62, inset: w * 0.08 };

  return [
    {
      kind: "trim",
      key: "shadow",
      d: centerD,
      length: centerLength,
      stroke: "#3A2A1C",
      width: w + 1,
      opacity: 0.16,
      dx: 0.8,
      dy: 1.8,
    },
    // 가장자리를 조금 어둡게 두르고 바탕을 안쪽에 얹어 둥근 끈처럼
    {
      kind: "trim",
      key: "rim",
      d: centerD,
      length: centerLength,
      stroke: colors.groove,
      width: w,
      opacity: 0.85,
    },
    {
      kind: "trim",
      key: "base",
      d: centerD,
      length: centerLength,
      stroke: colors.base,
      width: w * 0.8,
      opacity: 1,
    },
    {
      kind: "twist",
      key: "groove",
      segments: twistSegments(center, w, twist),
      stroke: colors.groove,
      width: w * 0.16,
      opacity: 0.8,
    },
    {
      kind: "twist",
      key: "light",
      segments: twistSegments(center, w, { ...twist, inset: w * 0.2, shift: w * 0.2 }),
      stroke: colors.light,
      width: w * 0.12,
      opacity: 0.6,
    },
    {
      kind: "trim",
      key: "sheen",
      d: toPathData(sheen),
      length: polylineLength(sheen),
      stroke: colors.light,
      width: 0.8,
      opacity: 0.3,
    },
  ];
};

function StrandLayer({
  layer,
  strand,
  time,
}: {
  layer: Layer;
  strand: KnotStrand;
  time: SharedValue<number>;
}) {
  const ease = EASING[strand.ease];
  const { start, end, hide, fromStart } = strand;
  const length = layer.kind === "trim" ? layer.length : 0;
  const segments = layer.kind === "twist" ? layer.segments : [];
  const isTwist = layer.kind === "twist";
  const baseOpacity = layer.opacity;

  const animatedProps = useAnimatedProps(
    (): { d?: string; strokeDasharray?: string; opacity: number } => {
      const ratio = time.value / TIMELINE_MS;
      const raw = Math.min(1, Math.max(0, (ratio - start) / (end - start)));
      const range = visibleRange(ease(raw), fromStart);
      const opacity = ratio >= hide ? 0 : baseOpacity;
      return isTwist
        ? { d: segmentsPath(segments, range.from, range.to), opacity }
        : { strokeDasharray: trimDash(length, range.from, range.to), opacity };
    },
  );

  const common = {
    fill: "none",
    stroke: layer.stroke,
    strokeWidth: layer.width,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    animatedProps,
  };

  if (layer.kind === "twist") {
    return <AnimatedPath d={segmentsPath(layer.segments, 0, 1)} {...common} />;
  }
  return (
    <AnimatedPath
      d={layer.d}
      transform={layer.dx || layer.dy ? `translate(${layer.dx ?? 0} ${layer.dy ?? 0})` : undefined}
      {...common}
    />
  );
}

function RopeStrand({ strand, time }: { strand: KnotStrand; time: SharedValue<number> }) {
  const layers = useMemo(() => buildLayers(strand), [strand]);

  return (
    <G>
      {layers.map((layer) => (
        <StrandLayer key={layer.key} layer={layer} strand={strand} time={time} />
      ))}
    </G>
  );
}

export default memo(RopeStrand);
