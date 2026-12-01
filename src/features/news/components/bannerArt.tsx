// 소식 배너 그림. Figma 'f레퍼런스 화면' 엽서(834×1200)를 같은 좌표로 따라 그렸다.
// 배너에는 엽서의 y 40~1040 구간을 보여 주고, 산은 세로로 눌러 그 안에 넣는다.
// 움직임(구름 · 풍경 · 호랑이)은 NewsBanner 가 조각을 감싸서 준다
import type { ReactNode } from "react";
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";

// 무대 = 엽서 좌표. top 은 배너 맨 위가 되는 엽서 y
export const STAGE = { width: 834, height: 1000, top: 40 } as const;

const C = {
  skyTop: "#CBD4DB",
  skyMid: "#DCDFDD",
  paper: "#EBE6DA",
  sun: "#EE5A2E",
  ridge: "#75685F",
  ridgeTop: "#8E827A",
  tile: "#1E2129",
  tileLine: "#2B2F39",
  navy: "#252C4D",
  navyDeep: "#20263F",
  disc: "#273058",
  discRim: "#2F3966",
  discPattern: "#1F274A",
  green: "#3E6B2B",
  greenDark: "#2F5722",
  greenLight: "#69B356",
  yellow: "#E6BC38",
  ring: "#24321D",
  flower: "#E8553B",
  flowerEdge: "#F6CDBE",
  flowerCenter: "#F0C02F",
  lotusGreen: "#7DC06A",
  lotusMid: "#3F8A3C",
  lotusNavy: "#2B3770",
  lotusRed: "#E2574A",
  beam: "#6A3B22",
  rafter: "#3A2818",
  vine: "#A8C98A",
  bell: "#C47B45",
  bellLine: "#DDA87F",
  bellDot: "#F1D5BC",
  fish: "#E2A13C",
  string: "#3B3B3B",
};

type Pt = { x: number; y: number };
const f1 = (n: number) => n.toFixed(1);

function Stage({ width, children }: { width: number; children: ReactNode }) {
  return (
    <Svg
      width={width}
      height={(width * STAGE.height) / STAGE.width}
      viewBox={`0 ${STAGE.top} ${STAGE.width} ${STAGE.height}`}
    >
      {children}
    </Svg>
  );
}

// 하늘: 위는 옅은 청회색, 아래로 갈수록 미색 종이
export function Sky({ width, height }: { width: number; height: number }) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 ${STAGE.top} ${STAGE.width} ${STAGE.height}`}
      preserveAspectRatio="none"
    >
      <Defs>
        <LinearGradient id="news-sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={C.skyTop} />
          <Stop offset="0.45" stopColor={C.skyMid} />
          <Stop offset="0.75" stopColor={C.paper} />
          <Stop offset="1" stopColor={C.paper} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={STAGE.top} width={STAGE.width} height={STAGE.height} fill="url(#news-sky)" />
    </Svg>
  );
}

// 해 (엽서: 가운데 205,163 · 반지름 88)
export const SUN = { x: 205, y: 163, r: 88 } as const;
export function Sun({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx={32} cy={32} r={32} fill={C.sun} />
    </Svg>
  );
}

// ── 산 ────────────────────────────────────────────────
// 엽서 아래 산(y 790~1200)을 배너 안(y 780~1040)으로 세로만 누른다
const HILL_SQUASH = 0.63;
const HILL_SHIFT = 780 - 790 * HILL_SQUASH;
export const hillY = (y: number) => y * HILL_SQUASH + HILL_SHIFT;

// 가운데 줄무늬 산: 같은 중심의 둥근 봉우리를 바깥부터 겹친다
const arch = (cx: number, top: number, hw: number) => {
  const base = 1210;
  const shoulder = top + (base - top) * 0.35;
  return `M${cx - hw} ${base} C${f1(cx - hw * 0.7)} ${f1(shoulder)} ${f1(cx - hw * 0.45)} ${top} ${cx} ${top} C${f1(cx + hw * 0.45)} ${top} ${f1(cx + hw * 0.7)} ${f1(shoulder)} ${cx + hw} ${base} Z`;
};
const MID_PEAK = { x: 425, top: 895 };
const STRIPES: [number, number, string][] = [
  [895, 215, "#7189B6"],
  [930, 180, "#4F6898"],
  [965, 150, "#8E8B93"],
  [1030, 112, "#C8CEDC"],
  [1075, 85, "#8E8C95"],
  [1125, 55, "#D5D9E2"],
  [1165, 22, "#3D4D74"],
];
// 호랑이가 서는 자리 = 가운데 봉우리 꼭대기 (눌린 좌표)
export const PEAK: Pt = { x: MID_PEAK.x, y: hillY(MID_PEAK.top) };

export function Mountains({ width }: { width: number }) {
  return (
    <Stage width={width}>
      <G transform={`translate(0 ${f1(HILL_SHIFT)}) scale(1 ${HILL_SQUASH})`}>
        {/* 왼쪽 큰 옅은 산 */}
        <Path
          d="M-10 820 C20 806 60 798 110 800 C160 802 190 830 220 875 C250 920 285 990 320 1060 L360 1210 L-10 1210 Z"
          fill="#A6B5CD"
        />
        {/* 오른쪽 회색 산 · 맨 오른쪽 산 */}
        <Path
          d="M480 1210 L500 1010 C530 975 570 945 610 942 C650 940 690 975 730 1020 L760 1210 Z"
          fill="#929DB2"
        />
        <Path d="M700 1210 L730 1030 C760 990 800 940 840 915 L840 1210 Z" fill="#8597B9" />
        {/* 가운데 줄무늬 산 */}
        {STRIPES.map(([top, hw, color]) => (
          <Path key={top} d={arch(MID_PEAK.x, top, hw)} fill={color} />
        ))}
        {/* 앞쪽 왼 · 오른 언덕 */}
        <Path
          d="M-10 1060 C50 1055 120 1075 175 1110 C210 1135 235 1170 250 1210 L-10 1210 Z"
          fill="#5F7DB0"
        />
        <Path
          d="M-10 1115 C60 1110 130 1135 170 1170 C185 1185 195 1200 200 1210 L-10 1210 Z"
          fill="#A9B0BE"
        />
        <Path d="M-10 1160 C40 1158 90 1175 120 1210 L-10 1210 Z" fill="#7D8EAE" />
        <Path d="M650 1210 C700 1140 760 1090 840 1060 L840 1210 Z" fill="#6F88B8" />
        <Path d="M720 1210 C760 1170 800 1140 840 1125 L840 1210 Z" fill="#9AA4B8" />
      </G>
    </Stage>
  );
}

// 넓은 화면에서 그림 왼쪽 빈자리를 채우는 산 띠: 그림 왼쪽 끝과 같은 높이 · 색으로 이어진다
export function HillFiller({ width, span }: { width: number; span: number }) {
  const bands: [number, string][] = [
    [820, "#A6B5CD"],
    [1060, "#5F7DB0"],
    [1115, "#A9B0BE"],
    [1160, "#7D8EAE"],
  ];
  return (
    <Svg
      width={width}
      height={(width * STAGE.height) / span}
      viewBox={`0 ${STAGE.top} ${span} ${STAGE.height}`}
      preserveAspectRatio="none"
    >
      {bands.map(([y, color]) => (
        <Rect key={y} x={0} y={hillY(y)} width={span} height={1210} fill={color} />
      ))}
    </Svg>
  );
}

// ── 처마 ──────────────────────────────────────────────
// 꽃 서까래 끝 줄 (엽서에서 잰 가운데 점). 처마의 다른 줄은 모두 이 줄에서 위로 띄워 그린다
const FLOWERS: Pt[] = [
  { x: 192, y: 477 },
  { x: 300, y: 452 },
  { x: 412, y: 422 },
  { x: 528, y: 385 },
  { x: 627, y: 345 },
  { x: 730, y: 297 },
  { x: 820, y: 250 },
];
// x 위치에서 꽃 줄의 높이 (양 끝은 이어서 늘린다)
const rowY = (x: number) => {
  const i = Math.max(0, Math.min(FLOWERS.length - 2, FLOWERS.findIndex((p) => p.x > x) - 1));
  const a = FLOWERS[x < FLOWERS[0].x ? 0 : i];
  const b = FLOWERS[x < FLOWERS[0].x ? 1 : i + 1];
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
};
// 꽃 줄에서 off1~off2 만큼 위에 놓인 띠
const band = (off1: number, off2: number) => {
  const xs = Array.from({ length: 38 }, (_, i) => 120 + i * 20);
  const upper = xs.map((x) => `${x} ${f1(rowY(x) - off2)}`);
  const lower = [...xs].reverse().map((x) => `${x} ${f1(rowY(x) - off1)}`);
  return `M${upper.join(" L")} L${lower.join(" L")} Z`;
};

// 용마루 (윗선 282,252 → 834,78)
const RIDGE_TOP = "M282 252 Q558 205 834 78";
const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});

// 검은 기와 덩어리: 용마루 아래 ~ 꽃 줄, 왼쪽은 두 단으로 들린 끝
const TILE_MASS = [
  "M286 274 Q558 227 834 100 L834 240",
  ...FLOWERS.slice()
    .reverse()
    .map((p) => `L${p.x} ${p.y}`),
  "C160 470 147 445 148 420 C149 395 158 380 175 378 L285 370",
  "C262 355 236 330 228 300 C222 278 228 262 242 258 C258 255 278 262 290 276 Z",
].join(" ");

// 기와 결: 용마루와 나란한 줄 + 엇갈린 이음매 (덩어리 안으로만 잘라 그린다)
const TILE_ROWS = Array.from({ length: 9 }, (_, i) => 22 + i * 22);
const tileRow = (dy: number) => `M240 ${252 + dy} Q558 ${205 + dy} 840 ${78 + dy}`;
const tileJoints = TILE_ROWS.slice(0, -1).flatMap((dy, row) =>
  Array.from({ length: 22 }, (_, k) => {
    const t = (k + (row % 2 ? 0.5 : 0)) / 21;
    const p = quad({ x: 240, y: 252 + dy }, { x: 558, y: 205 + dy }, { x: 840, y: 78 + dy }, t);
    return `M${f1(p.x)} ${f1(p.y)} l0 22`;
  }),
);

// 수막새 (둥근 기와 끝): 남색 원 + 은은한 꽃무늬
function Disc({ p, r }: { p: Pt; r: number }) {
  return (
    <G>
      <Circle cx={p.x} cy={p.y} r={r} fill={C.disc} stroke={C.discRim} strokeWidth={1.5} />
      <G fill="none" stroke={C.discPattern} strokeWidth={2}>
        <Circle cx={p.x} cy={p.y} r={r * 0.62} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return (
            <Circle
              key={i}
              cx={p.x + Math.cos(a) * r * 0.62}
              cy={p.y + Math.sin(a) * r * 0.62}
              r={r * 0.2}
            />
          );
        })}
      </G>
    </G>
  );
}
const discRow = (offset: number, from: number, step: number) =>
  Array.from({ length: Math.ceil((850 - from) / step) }, (_, i) => {
    const x = from + i * step;
    return { x, y: rowY(x) - offset };
  });
const UPPER_DISCS = discRow(148, 300, 100);
const LOWER_DISCS = discRow(72, 250, 105);

// 꽃 서까래 끝: 검푸른 테 + 붉은 다섯 꽃잎 + 노란 가운데, 오른쪽에 연두 · 노랑 둥근 줄
function FlowerEnd({ p }: { p: Pt }) {
  return (
    <G>
      <Path
        d={`M${p.x + 40} ${p.y - 34} Q${p.x + 60} ${p.y} ${p.x + 40} ${p.y + 34}`}
        fill="none"
        stroke={C.yellow}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <Path
        d={`M${p.x + 29} ${p.y - 35} Q${p.x + 48} ${p.y} ${p.x + 29} ${p.y + 35}`}
        fill="none"
        stroke={C.greenLight}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <Circle cx={p.x} cy={p.y} r={33} fill={C.ring} />
      {Array.from({ length: 5 }, (_, i) => {
        const a = ((i * 72 - 90) * Math.PI) / 180;
        return (
          <Circle
            key={i}
            cx={p.x + Math.cos(a) * 13}
            cy={p.y + Math.sin(a) * 13}
            r={12.5}
            fill={C.flower}
            stroke={C.flowerEdge}
            strokeWidth={2}
          />
        );
      })}
      <Circle cx={p.x} cy={p.y} r={8} fill={C.flowerCenter} />
    </G>
  );
}

// 무지개 연꽃 (세 봉우리 반원을 바깥부터 노랑 · 연두 · 초록 · 남색, 가운데 붉은 점)
const lotusPath = (x: number, y: number, k: number) => {
  const w = 35 * k;
  const h = 1 * k;
  return `M${f1(x - w)} ${y} C${f1(x - w)} ${f1(y - 12 * h)} ${f1(x - 22 * k)} ${f1(y - 16 * h)} ${f1(x - 15 * k)} ${f1(y - 12 * h)} C${f1(x - 12 * k)} ${f1(y - 25 * h)} ${f1(x + 12 * k)} ${f1(y - 25 * h)} ${f1(x + 15 * k)} ${f1(y - 12 * h)} C${f1(x + 22 * k)} ${f1(y - 16 * h)} ${f1(x + w)} ${f1(y - 12 * h)} ${f1(x + w)} ${y} Z`;
};
function Lotus({ p }: { p: Pt }) {
  return (
    <G>
      <Path d={lotusPath(p.x, p.y, 1)} fill={C.yellow} />
      <Path d={lotusPath(p.x, p.y, 0.78)} fill={C.lotusGreen} />
      <Path d={lotusPath(p.x, p.y, 0.56)} fill={C.lotusMid} />
      <Path d={lotusPath(p.x, p.y, 0.36)} fill={C.lotusNavy} />
      <Circle cx={p.x} cy={p.y - 3} r={3.2} fill={C.lotusRed} />
    </G>
  );
}
const UPPER_LOTUS: Pt[] = [
  { x: 330, y: 528 },
  { x: 435, y: 490 },
  { x: 535, y: 463 },
  { x: 645, y: 421 },
  { x: 760, y: 373 },
];
const LOWER_LOTUS: Pt[] = [
  { x: 652, y: 510 },
  { x: 702, y: 545 },
  { x: 754, y: 572 },
  { x: 816, y: 580 },
];

// 아래 초록 단청: 오른쪽 아래로 물결(서까래마다 한 덩이)진 끝
const LOBES: Pt[] = [
  { x: 834, y: 664 },
  { x: 765, y: 650 },
  { x: 680, y: 632 },
  { x: 600, y: 600 },
  { x: 530, y: 560 },
  { x: 452, y: 548 },
  { x: 380, y: 528 },
];
const lobeEdge = LOBES.slice(1)
  .map((b, i) => {
    const a = LOBES[i];
    return `Q${f1((a.x + b.x) / 2 + 6)} ${f1((a.y + b.y) / 2 + 20)} ${b.x} ${b.y}`;
  })
  .join(" ");
const LOBE_LINE = `M${LOBES[0].x} ${LOBES[0].y} ${lobeEdge}`;
const GREEN_MASS = `M158 480 C150 450 175 440 192 440 L834 200 L834 664 ${lobeEdge} Q340 535 300 532 Q230 532 165 515 C152 505 152 492 158 480 Z`;

// 풍경을 거는 자리 = 첫 연꽃 가운데 아래
export const BELL_HOOK: Pt = { x: 330, y: 528 };

export function Eave({ width }: { width: number }) {
  return (
    <Stage width={width}>
      <Defs>
        <ClipPath id="news-green">
          <Path d={GREEN_MASS} />
        </ClipPath>
        <ClipPath id="news-tile">
          <Path d={TILE_MASS} />
        </ClipPath>
      </Defs>

      {/* 초록 단청 · 물결 끝 줄무늬 · 서까래 · 도리 · 덩굴 · 연꽃 */}
      <Path d={GREEN_MASS} fill={C.green} />
      <G clipPath="url(#news-green)" fill="none">
        <Path d={LOBE_LINE} transform="translate(-6 -34)" stroke={C.greenDark} strokeWidth={6} />
        <Path d={LOBE_LINE} transform="translate(-4 -22)" stroke={C.yellow} strokeWidth={8} />
        <Path d={LOBE_LINE} transform="translate(-2 -12)" stroke={C.greenLight} strokeWidth={6} />
        <G stroke={C.rafter} strokeWidth={9}>
          {LOBES.slice(1, 5).map((p, i) => (
            <Path key={p.x} d={`M${p.x} ${p.y + 4} L840 ${[617, 556, 492, 425][i]}`} />
          ))}
        </G>
      </G>
      {LOWER_LOTUS.map((p) => (
        <Lotus key={p.x} p={p} />
      ))}
      <Path d="M380 531 L840 379" stroke={C.beam} strokeWidth={18} />
      <Path
        d="M392 527 C430 537 470 540 500 535 C515 532 528 524 526 514 C524 505 512 505 510 513 C508 520 518 524 524 518 C560 505 640 482 840 408"
        fill="none"
        stroke={C.vine}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {UPPER_LOTUS.map((p) => (
        <Lotus key={p.x} p={p} />
      ))}

      {/* 검은 기와 덩어리 · 기와 결 · 남색 띠 · 수막새 */}
      <Path d={TILE_MASS} fill={C.tile} />
      <G clipPath="url(#news-tile)">
        <G fill="none" stroke={C.tileLine} strokeWidth={1.4}>
          {TILE_ROWS.map((dy) => (
            <Path key={dy} d={tileRow(dy)} />
          ))}
          {tileJoints.map((d) => (
            <Path key={d} d={d} />
          ))}
        </G>
        <Path d={band(118, 176)} fill={C.navyDeep} />
        <Path d={band(42, 102)} fill={C.navy} />
        {UPPER_DISCS.map((p) => (
          <Disc key={p.x} p={p} r={26} />
        ))}
        {LOWER_DISCS.map((p) => (
          <Disc key={p.x} p={p} r={30} />
        ))}
      </G>

      {/* 꽃 서까래 끝 */}
      {FLOWERS.map((p) => (
        <FlowerEnd key={p.x} p={p} />
      ))}

      {/* 용마루 */}
      <Path
        d={`${RIDGE_TOP} L834 102 Q558 229 286 276 C278 272 276 258 282 252 Z`}
        fill={C.ridge}
      />
      <Path d="M285 255 Q558 208 834 81" fill="none" stroke={C.ridgeTop} strokeWidth={4} />
    </Stage>
  );
}

// ── 풍경 ──────────────────────────────────────────────
// 긴 줄 · 종(가로줄 · 점무늬 치마) · 아래 줄 · 물고기. 맨 위 가운데(줄 끝)를 중심으로 흔든다
export const BELL = { width: 98, height: 220, hookX: 48 } as const;

export function WindBell({ width }: { width: number }) {
  return (
    <Svg
      width={width}
      height={(width * BELL.height) / BELL.width}
      viewBox={`0 0 ${BELL.width} ${BELL.height}`}
    >
      <Path d="M48 0 V80 M48 156 V194" stroke={C.string} strokeWidth={1.8} />
      <Circle cx={48} cy={79} r={3.5} fill={C.bell} />
      <Path d="M21 128 C21 100 30 82 48 82 C66 82 75 100 75 128 Z" fill={C.bell} />
      <Path
        d="M21 126 L75 126 C78 140 82 150 86 155 Q48 162 10 155 C14 150 18 140 21 126 Z"
        fill={C.bell}
      />
      <Path d="M20 128 H76" stroke={C.bellLine} strokeWidth={1.2} />
      <G fill={C.bellDot}>
        {[24, 36, 48, 60, 72].map((x) => (
          <Circle key={x} cx={x} cy={145} r={2.2} />
        ))}
      </G>
      <Circle cx={48} cy={191} r={2.4} fill={C.string} />
      <Path
        d="M14 207 C18 196 40 193 62 197 C70 199 76 202 80 205 L94 197 L90 207 L94 217 L80 210 C72 215 62 218 50 218 C34 219 18 216 14 207 Z"
        fill={C.fish}
      />
    </Svg>
  );
}

// 물고기를 맞을 때 옆에 번지는 짧은 선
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
