// 소식 배너 그림 조각 (Figma 'f레퍼런스 화면' 엽서 참고: 해 · 단청 처마 · 풍경. 구름은 Figma cloud1~3 SVG).
// 좌표는 배너 무대 390×280 기준. 움직임은 NewsBanner 가 조각을 감싸서 준다
import Svg, { Circle, G, Path } from "react-native-svg";

export const STAGE = { width: 390, height: 280 } as const;

const C = {
  sun: "#E96743",
  ridge: "#6E6560",
  ridgeLight: "#9A918A",
  ridgeDark: "#4A433F",
  tile: "#2C3648",
  tileLight: "#55637D",
  tileCap: "#34405A",
  tileRim: "#7383A0",
  trough: "#151C28",
  green: "#3F7B3A",
  greenLight: "#7DB35A",
  yellow: "#E8C547",
  flower: "#E8603E",
  flowerCenter: "#F5D04A",
  rafter: "#4A3326",
  bronze: "#B8743F",
  bronzeDark: "#8C5530",
  fish: "#E0A23A",
  string: "#3A3A3A",
};

// 해: Figma sun(1327:64181) 단색 원
export function Sun({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx={32} cy={32} r={32} fill={C.sun} />
    </Svg>
  );
}

const FLOWERS: [number, number][] = [
  [158, 142],
  [206, 133],
  [256, 120],
  [306, 106],
  [356, 92],
];
// ── 기와 지붕 ── 처마 끝 선(eave)과 용마루 선(ridge)을 2차 곡선으로 두고, 그 사이를 수키와 줄로 채운다
type Pt = { x: number; y: number };
const quad = (a: Pt, c: Pt, b: Pt, u: number): Pt => ({
  x: (1 - u) ** 2 * a.x + 2 * (1 - u) * u * c.x + u ** 2 * b.x,
  y: (1 - u) ** 2 * a.y + 2 * (1 - u) * u * c.y + u ** 2 * b.y,
});
const EAVE = { a: { x: 124, y: 131 }, c: { x: 256, y: 114 }, b: { x: 398, y: 66 } };
const RIDGE = { a: { x: 142, y: 98 }, c: { x: 262, y: 74 }, b: { x: 398, y: 22 } };
const eaveAt = (u: number) => quad(EAVE.a, EAVE.c, EAVE.b, u);
const ridgeAt = (u: number) => quad(RIDGE.a, RIDGE.c, RIDGE.b, u);
const f1 = (n: number) => n.toFixed(1);

const TILE_ROWS = 15;
// 수키와 한 줄: 처마 끝(아래)에서 용마루(위)로 올라가는 볼록한 기와 줄
const tileRows = Array.from({ length: TILE_ROWS }, (_, i) => {
  const u = 0.035 + (i / (TILE_ROWS - 1)) * 0.93;
  const bottom = eaveAt(u);
  const top = ridgeAt(Math.min(1, u + 0.035));
  return { u, bottom, top };
});
// 처마 끝 수막새 사이의 암막새 자리
const troughs = tileRows.slice(0, -1).map((row, i) => eaveAt((row.u + tileRows[i + 1].u) / 2));
// 기와 겹침 줄 (수키와가 이어지는 마디)
const OVERLAPS = [0.28, 0.52, 0.74];
const ROOF_PATH = `M${EAVE.a.x} ${EAVE.a.y} Q${EAVE.c.x} ${EAVE.c.y} ${EAVE.b.x} ${EAVE.b.y} L${RIDGE.b.x} ${RIDGE.b.y} Q${RIDGE.c.x} ${RIDGE.c.y} ${RIDGE.a.x} ${RIDGE.a.y} Z`;

function TileCap({ x, y }: { x: number; y: number }) {
  return (
    <G>
      <Circle cx={x} cy={y} r={7.6} fill={C.tileCap} />
      <Circle cx={x} cy={y} r={7.6} fill="none" stroke={C.tileRim} strokeWidth={1.1} />
      <Circle
        cx={x}
        cy={y}
        r={4.6}
        fill="none"
        stroke={C.tileRim}
        strokeWidth={0.7}
        opacity={0.7}
      />
      {/* 연꽃무늬 */}
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <Circle
            key={deg}
            cx={x + Math.cos(rad) * 2.6}
            cy={y + Math.sin(rad) * 2.6}
            r={1.1}
            fill={C.tileRim}
          />
        );
      })}
      <Circle cx={x} cy={y} r={1.2} fill={C.tileRim} />
    </G>
  );
}

function Roof() {
  return (
    <G>
      {/* 바탕 = 암키와 골 (어두운 홈) */}
      <Path d={ROOF_PATH} fill={C.trough} />
      {/* 수키와 줄: 볼록한 몸 · 왼쪽 윤기 · 오른쪽 그늘 */}
      {tileRows.map(({ bottom, top }, i) => (
        <G key={i}>
          <Path
            d={`M${f1(bottom.x)} ${f1(bottom.y)} L${f1(top.x)} ${f1(top.y)}`}
            stroke={C.tile}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <Path
            d={`M${f1(bottom.x - 3.6)} ${f1(bottom.y - 1)} L${f1(top.x - 3)} ${f1(top.y - 0.6)}`}
            stroke={C.tileLight}
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={0.85}
          />
          <Path
            d={`M${f1(bottom.x + 4.4)} ${f1(bottom.y + 0.8)} L${f1(top.x + 3.6)} ${f1(top.y + 0.6)}`}
            stroke={C.trough}
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0.8}
          />
          {/* 기와가 겹치는 마디 */}
          {OVERLAPS.map((k) => {
            const x = bottom.x + (top.x - bottom.x) * k;
            const y = bottom.y + (top.y - bottom.y) * k;
            return (
              <Path
                key={k}
                d={`M${f1(x - 6)} ${f1(y + 1.4)} Q${f1(x)} ${f1(y + 4)} ${f1(x + 6)} ${f1(y + 1.4)}`}
                fill="none"
                stroke={C.trough}
                strokeWidth={1.1}
                opacity={0.9}
              />
            );
          })}
        </G>
      ))}
      {/* 암막새: 수막새 사이 아래로 드리운 기와 끝 */}
      {troughs.map((p, i) => (
        <Path
          key={i}
          d={`M${f1(p.x - 6)} ${f1(p.y - 1)} Q${f1(p.x)} ${f1(p.y + 7)} ${f1(p.x + 6)} ${f1(p.y - 1)} Z`}
          fill={C.tileCap}
          stroke={C.tileRim}
          strokeWidth={0.6}
        />
      ))}
      {/* 수막새: 둥근 기와 끝 · 연꽃무늬 */}
      {tileRows.map(({ bottom }, i) => (
        <TileCap key={i} x={bottom.x} y={bottom.y} />
      ))}
      {/* 용마루: 기와를 여러 겹 쌓은 마루 · 윗면 윤기 */}
      <Path
        d={`M${RIDGE.a.x - 4} ${RIDGE.a.y + 2} Q${RIDGE.c.x} ${RIDGE.c.y} ${RIDGE.b.x} ${RIDGE.b.y}`}
        fill="none"
        stroke={C.ridge}
        strokeWidth={13}
        strokeLinecap="round"
      />
      {[-4, 0, 4].map((dy) => (
        <Path
          key={dy}
          d={`M${RIDGE.a.x} ${RIDGE.a.y + dy} Q${RIDGE.c.x} ${RIDGE.c.y + dy} ${RIDGE.b.x} ${RIDGE.b.y + dy}`}
          fill="none"
          stroke={dy < 0 ? C.ridgeLight : C.ridgeDark}
          strokeWidth={dy < 0 ? 1.8 : 1}
          opacity={0.9}
        />
      ))}
      {/* 추녀: 처마 왼쪽 끝이 하늘로 들린다 */}
      <Path
        d="M124 131 C114 126 109 116 112 106 C114 101 119 99 123 101"
        fill="none"
        stroke={C.tile}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <Path
        d="M117 124 C112 118 111 110 114 106"
        fill="none"
        stroke={C.tileLight}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <TileCap x={123} y={101} />
    </G>
  );
}

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <G>
      {[0, 72, 144, 216, 288].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <Circle
            key={deg}
            cx={x + Math.cos(rad) * 4.2}
            cy={y + Math.sin(rad) * 4.2}
            r={3.6}
            fill={C.flower}
          />
        );
      })}
      <Circle cx={x} cy={y} r={2.4} fill={C.flowerCenter} />
    </G>
  );
}

// 단청 처마: 위 용마루 · 기와 · 수막새 · 초록 단청 띠(꽃 문양) · 서까래. 오른쪽 위에서 비스듬히 내려온다
export function Eave({ width }: { width: number }) {
  return (
    <Svg
      width={width}
      height={width * (STAGE.height / STAGE.width)}
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
    >
      {/* 서까래 (단청 띠 아래로 비치는 나무) */}
      <G stroke={C.rafter} strokeWidth={4} strokeLinecap="round">
        <Path d="M250 150 L282 196" />
        <Path d="M290 138 L326 186" />
        <Path d="M330 126 L368 172" />
        <Path d="M370 112 L392 140" />
      </G>
      {/* 초록 단청 띠 */}
      <Path
        d="M132 128 C170 124 260 108 390 70 L390 120 C300 150 210 162 148 162 C134 158 128 140 132 128 Z"
        fill={C.green}
      />
      <Path d="M140 150 C200 150 290 134 390 102" fill="none" stroke={C.yellow} strokeWidth={3} />
      <Path
        d="M142 156 C205 156 295 141 390 111"
        fill="none"
        stroke={C.greenLight}
        strokeWidth={2}
      />
      {FLOWERS.map(([x, y]) => (
        <Flower key={x} x={x} y={y} />
      ))}
      <Roof />
    </Svg>
  );
}

// 풍경: 고리 줄 · 종 · 아래 줄 · 물고기. 맨 위(줄 끝)를 중심으로 흔든다
export const BELL = { width: 34, height: 70 } as const;

export function WindBell() {
  return (
    <Svg width={BELL.width} height={BELL.height} viewBox="0 0 34 70">
      <Path d="M17 0 V14" stroke={C.string} strokeWidth={1.2} />
      <Path d="M5 40 C5 24 10 14 17 14 C24 14 29 24 29 40 Z" fill={C.bronze} />
      <Path d="M3 40 H31 V44 H3 Z" fill={C.bronzeDark} />
      <G fill={C.bronzeDark}>
        <Circle cx={11} cy={34} r={1.2} />
        <Circle cx={17} cy={35} r={1.2} />
        <Circle cx={23} cy={34} r={1.2} />
      </G>
      <Path d="M17 44 V58" stroke={C.string} strokeWidth={1.2} />
      <Path d="M8 63 C10 58 20 58 24 62 L30 58 L29 66 L24 64 C20 68 10 68 8 63 Z" fill={C.fish} />
    </Svg>
  );
}

// 종이 울릴 때 옆에 번지는 짧은 선
export function RingMarks({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30">
      <G stroke={C.sun} strokeWidth={2.2} strokeLinecap="round">
        <Path d="M4 6 L10 11" />
        <Path d="M2 16 H10" />
        <Path d="M4 26 L10 21" />
      </G>
    </Svg>
  );
}
