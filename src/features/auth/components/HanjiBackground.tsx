import { memo } from "react";
import Svg, { Defs, Ellipse, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { seededRandom, STAGE_HEIGHT, STAGE_WIDTH } from "@/features/auth/lib/splashKnot";

// Figma 스플래시 바탕색 · 빛(572:24350, 원형 그라데이션)
const PAPER = "#F7F2E8";
const FIBER = "#DCCFB8";
const FIBER_LIGHT = "#FFFDF7";
const SPECK = "#C9B99C";

type Fiber = { d: string; width: number; opacity: number; light: boolean };
type Speck = { cx: number; cy: number; rx: number; ry: number; opacity: number };

// 한지 결: 길게 휘어진 닥나무 섬유 · 작은 티끌 · 옅은 얼룩. 씨앗이 고정이라 매번 같은 모양
const buildHanji = () => {
  const random = seededRandom(2026);
  const fibers: Fiber[] = Array.from({ length: 140 }, () => {
    const x = random() * STAGE_WIDTH;
    const y = random() * STAGE_HEIGHT;
    const length = 18 + random() * 70;
    const angle = random() * Math.PI;
    const bend = (random() - 0.5) * 22;
    const ex = x + Math.cos(angle) * length;
    const ey = y + Math.sin(angle) * length;
    const cx = (x + ex) / 2 - Math.sin(angle) * bend;
    const cy = (y + ey) / 2 + Math.cos(angle) * bend;
    return {
      d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      width: 0.4 + random() * 0.8,
      opacity: 0.25 + random() * 0.35,
      light: random() < 0.35,
    };
  });
  const specks: Speck[] = Array.from({ length: 70 }, () => ({
    cx: random() * STAGE_WIDTH,
    cy: random() * STAGE_HEIGHT,
    rx: 0.4 + random() * 1.1,
    ry: 0.3 + random() * 0.7,
    opacity: 0.25 + random() * 0.35,
  }));
  const blotches: Speck[] = Array.from({ length: 9 }, () => ({
    cx: random() * STAGE_WIDTH,
    cy: random() * STAGE_HEIGHT,
    rx: 40 + random() * 70,
    ry: 30 + random() * 60,
    opacity: 0.18 + random() * 0.15,
  }));
  return { fibers, specks, blotches };
};

// 한 번만 만들어 둔다 (모양이 고정이라 다시 계산할 필요 없음)
const HANJI = buildHanji();

function HanjiBackground() {
  const { fibers, specks, blotches } = HANJI;

  return (
    <Svg
      width={STAGE_WIDTH}
      height={STAGE_HEIGHT}
      viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <Defs>
        {/* 도형 크기 기준(기본값) 원형 그라데이션 → 타원에 맞춰 퍼진다 */}
        <RadialGradient id="splash-glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#D1A454" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#C4D9D2" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={STAGE_WIDTH} height={STAGE_HEIGHT} fill={PAPER} />
      {blotches.map((b, index) => (
        <Ellipse
          key={`b${index}`}
          cx={b.cx}
          cy={b.cy}
          rx={b.rx}
          ry={b.ry}
          fill="#EFE6D3"
          opacity={b.opacity}
        />
      ))}
      <Ellipse cx={195} cy={330} rx={175} ry={160} fill="url(#splash-glow)" />
      {fibers.map((f, index) => (
        <Path
          key={`f${index}`}
          d={f.d}
          stroke={f.light ? FIBER_LIGHT : FIBER}
          strokeWidth={f.width}
          strokeLinecap="round"
          opacity={f.opacity}
          fill="none"
        />
      ))}
      {specks.map((s, index) => (
        <Ellipse
          key={`s${index}`}
          cx={s.cx}
          cy={s.cy}
          rx={s.rx}
          ry={s.ry}
          fill={SPECK}
          opacity={s.opacity}
        />
      ))}
    </Svg>
  );
}

export default memo(HanjiBackground);
