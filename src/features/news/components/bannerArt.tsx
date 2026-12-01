// 소식 배너 그림 (Figma 'f레퍼런스 화면' 엽서를 배너 비율로 옮김).
// 하늘 · 해 · 단청 처마(용마루 · 기와면 · 큰 기와 끝 · 파란 통 기와 · 꽃 서까래 끝 · 연꽃 서까래 끝 · 도리 · 서까래 · 초록 단청)
// · 풍경 · 뒷산. 좌표는 배너 무대 390×300 기준. 움직임은 NewsBanner 가 조각을 감싸서 준다
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";

export const STAGE = { width: 390, height: 300 } as const;

const C = {
  skyTop: "#C5CFDA",
  skyMid: "#DCE0E2",
  paper: "#EEEBE3",
  sun: "#EE5A2A",
  ridge: "#7B706B",
  ridgeTop: "#948983",
  roof: "#1A2030",
  roofLine: "#283047",
  cap: "#1D2548",
  capRim: "#33407A",
  capPattern: "#2C3870",
  sleeve: "#2E3D85",
  sleeveDark: "#22306C",
  endGreen: "#23501E",
  green: "#3C7A2B",
  greenDark: "#2C5E20",
  greenLight: "#6DBE45",
  yellow: "#E9C440",
  blue: "#2F5DA8",
  red: "#E0524A",
  flower: "#F05A3C",
  flowerEdge: "#FBD3C4",
  flowerCenter: "#F2C330",
  beam: "#7A4A2A",
  rafter: "#4A2E1E",
  vine: "#A8DA72",
  bronze: "#C7783F",
  bronzeDark: "#9A5A2D",
  bronzeDot: "#F3D9B5",
  fish: "#E5A33B",
  string: "#3A3A3A",
  mountainPale: "#AEBCD0",
  mountainGray: "#9DA9BB",
};

type Pt = { x: number; y: number };
const lerp = (a: Pt, b: Pt, u: number): Pt => ({
  x: a.x + (b.x - a.x) * u,
  y: a.y + (b.y - a.y) * u,
});
const f1 = (n: number) => n.toFixed(1);
// 왼쪽(낮음)에서 오른쪽(높음)으로 올라가는 줄 위에 간격대로 점을 놓는다
const along = (a: Pt, b: Pt, spacing: number, offset = 0) => {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const out: Pt[] = [];
  for (let d = offset; d <= len; d += spacing) out.push(lerp(a, b, d / len));
  return out;
};

function Stage({ width, children }: { width: number; children: React.ReactNode }) {
  return (
    <Svg
      width={width}
      height={(width * STAGE.height) / STAGE.width}
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
    >
      {children}
    </Svg>
  );
}

// 하늘: 위는 연한 청회색, 아래로 미색 종이
export function Sky({ width }: { width: number }) {
  return (
    <Stage width={width}>
      <Defs>
        <LinearGradient id="news-sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={C.skyTop} />
          <Stop offset="0.45" stopColor={C.skyMid} />
          <Stop offset="0.75" stopColor={C.paper} />
          <Stop offset="1" stopColor={C.paper} />
        </LinearGradient>
      </Defs>
      <Rect width={STAGE.width} height={STAGE.height} fill="url(#news-sky)" />
    </Stage>
  );
}

// 해: 붉은 원
export function Sun({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx={32} cy={32} r={32} fill={C.sun} />
    </Svg>
  );
}

// 뒷산: 왼쪽 큰 옅은 파란 산 · 오른쪽 회색 산 (가운데 줄무늬 봉우리는 Figma 산 SVG)
export function BackHills({ width }: { width: number }) {
  return (
    <Stage width={width}>
      <Path
        d="M-10 300 L-10 222 C10 214 34 206 52 212 C74 220 96 246 128 262 C150 274 170 290 186 300 Z"
        fill={C.mountainPale}
      />
      <Path
        d="M220 300 C240 284 262 262 292 248 C318 238 346 236 372 244 C384 248 394 252 400 256 L400 300 Z"
        fill={C.mountainGray}
      />
    </Stage>
  );
}

// 큰 기와 끝 (짙은 남색 원 · 은은한 꽃무늬)
function CapEnd({ p, r }: { p: Pt; r: number }) {
  return (
    <G>
      <Circle cx={p.x} cy={p.y} r={r} fill={C.cap} stroke={C.capRim} strokeWidth={1} />
      <G fill="none" stroke={C.capPattern} strokeWidth={0.9}>
        {[0, 72, 144, 216, 288].map((deg) => {
          const a = (deg * Math.PI) / 180;
          return (
            <Circle
              key={deg}
              cx={p.x + Math.cos(a) * r * 0.42}
              cy={p.y + Math.sin(a) * r * 0.42}
              r={r * 0.32}
            />
          );
        })}
        <Circle cx={p.x} cy={p.y} r={r * 0.18} />
      </G>
    </G>
  );
}

// 꽃 서까래 끝: 짙은 초록 원 + 붉은 다섯 꽃잎 + 노란 가운데, 뒤로 노랑 · 연두 띠가 감긴다
function FlowerEnd({ p, r }: { p: Pt; r: number }) {
  return (
    <G>
      <Circle cx={p.x + r * 0.55} cy={p.y - r * 0.18} r={r * 1.12} fill={C.green} />
      <Path
        d={`M${f1(p.x + r * 0.2)} ${f1(p.y - r * 1.05)} A${f1(r * 1.15)} ${f1(r * 1.15)} 0 0 1 ${f1(p.x + r * 0.3)} ${f1(p.y + r * 1.02)}`}
        fill="none"
        stroke={C.yellow}
        strokeWidth={r * 0.26}
      />
      <Path
        d={`M${f1(p.x + r * 0.55)} ${f1(p.y - r * 1.12)} A${f1(r * 1.35)} ${f1(r * 1.35)} 0 0 1 ${f1(p.x + r * 0.65)} ${f1(p.y + r * 0.98)}`}
        fill="none"
        stroke={C.greenLight}
        strokeWidth={r * 0.22}
      />
      <Circle cx={p.x} cy={p.y} r={r} fill={C.endGreen} />
      {[0, 72, 144, 216, 288].map((deg) => {
        const a = ((deg - 90) * Math.PI) / 180;
        return (
          <Circle
            key={deg}
            cx={p.x + Math.cos(a) * r * 0.38}
            cy={p.y + Math.sin(a) * r * 0.38}
            r={r * 0.36}
            fill={C.flower}
            stroke={C.flowerEdge}
            strokeWidth={0.6}
          />
        );
      })}
      <Circle cx={p.x} cy={p.y} r={r * 0.22} fill={C.flowerCenter} />
    </G>
  );
}

// 연꽃 서까래 끝: 반원을 겹친 무지개 연꽃 (노랑 · 연두 · 파랑 · 빨강)
function LotusEnd({ p, r }: { p: Pt; r: number }) {
  const dome = (rr: number, fill: string) => (
    <Path
      d={`M${f1(p.x - rr)} ${f1(p.y)} A${f1(rr)} ${f1(rr * 0.8)} 0 0 1 ${f1(p.x + rr)} ${f1(p.y)} Z`}
      fill={fill}
    />
  );
  return (
    <G>
      {dome(r, C.yellow)}
      {dome(r * 0.78, C.greenLight)}
      {dome(r * 0.56, C.blue)}
      {dome(r * 0.32, C.red)}
    </G>
  );
}

// 처마 줄 (무대 좌표). 왼쪽 끝이 낮고 오른쪽으로 갈수록 높다
const RIDGE = { a: { x: 118, y: 104 }, b: { x: 404, y: 28 } };
const CAP_ROW = { a: { x: 112, y: 138 }, b: { x: 404, y: 66 } };
const SLEEVE_ROW = { a: { x: 128, y: 150 }, b: { x: 404, y: 82 } };
const FLOWER_ROW = { a: { x: 108, y: 168 }, b: { x: 404, y: 96 } };
const LOTUS_ROW = { a: { x: 186, y: 186 }, b: { x: 404, y: 132 } };
const BEAM = { a: { x: 196, y: 196 }, b: { x: 404, y: 142 } };

const caps = along(CAP_ROW.a, CAP_ROW.b, 27, 8);
const sleeves = along(SLEEVE_ROW.a, SLEEVE_ROW.b, 27, 20);
const flowers = along(FLOWER_ROW.a, FLOWER_ROW.b, 29, 10);
const lotuses = along(LOTUS_ROW.a, LOTUS_ROW.b, 30, 6);

// 풍경을 거는 자리: 왼쪽에서 세 번째 꽃 서까래 끝 아래
export const BELL_HOOK: Pt = { x: flowers[2].x, y: flowers[2].y + 12 };

export function Eave({ width }: { width: number }) {
  return (
    <Stage width={width}>
      {/* 맨 아래 초록 단청 덩어리 (오른쪽 아래로 물결 끝) */}
      <Path
        d="M172 196 L404 128 L404 236 C390 238 384 224 370 226 C356 228 352 214 338 216 C324 218 320 206 306 208 C292 210 286 200 272 202 C258 204 252 196 238 198 C222 200 214 204 196 206 Z"
        fill={C.green}
      />
      <G fill="none" strokeLinecap="round">
        <Path d="M214 210 C270 196 330 184 404 168" stroke={C.yellow} strokeWidth={2.6} />
        <Path d="M222 216 C280 202 338 190 404 176" stroke={C.greenLight} strokeWidth={2} />
        <Path d="M240 220 C296 208 350 196 404 186" stroke={C.greenDark} strokeWidth={3} />
      </G>
      {/* 서까래: 도리에서 오른쪽 아래로 */}
      <G stroke={C.rafter} strokeWidth={3.4} strokeLinecap="round">
        {[0.18, 0.36, 0.54, 0.72, 0.9].map((u) => {
          const s = lerp(BEAM.a, BEAM.b, u);
          return <Path key={u} d={`M${f1(s.x)} ${f1(s.y)} L${f1(s.x + 34)} ${f1(s.y + 62)}`} />;
        })}
      </G>
      {/* 도리 (갈색 들보) · 연두 덩굴 */}
      <Path
        d={`M${BEAM.a.x} ${BEAM.a.y} L${BEAM.b.x} ${BEAM.b.y}`}
        stroke={C.beam}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Path
        d="M232 194 C226 190 220 194 224 198 C228 201 234 197 236 192 C250 188 300 172 404 146"
        fill="none"
        stroke={C.vine}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      {/* 뒷줄 연꽃 서까래 끝 */}
      {lotuses.map((p, i) => (
        <LotusEnd key={i} p={p} r={11} />
      ))}
      {/* 기와면 (격자무늬) */}
      <Path
        d={`M${RIDGE.a.x} ${RIDGE.a.y} L${RIDGE.b.x} ${RIDGE.b.y} L${CAP_ROW.b.x} ${CAP_ROW.b.y + 4} L${CAP_ROW.a.x - 6} ${CAP_ROW.a.y + 6} Z`}
        fill={C.roof}
      />
      <G stroke={C.roofLine} strokeWidth={0.7}>
        {[0.25, 0.5, 0.75].map((k) => {
          const a = lerp(RIDGE.a, CAP_ROW.a, k);
          const b = lerp(RIDGE.b, CAP_ROW.b, k);
          return <Path key={k} d={`M${f1(a.x)} ${f1(a.y)} L${f1(b.x)} ${f1(b.y)}`} />;
        })}
        {along(RIDGE.a, RIDGE.b, 9, 4).map((p, i) => {
          const q = lerp(CAP_ROW.a, CAP_ROW.b, (p.x - RIDGE.a.x) / (RIDGE.b.x - RIDGE.a.x));
          return <Path key={i} d={`M${f1(p.x)} ${f1(p.y + 4)} L${f1(q.x)} ${f1(q.y - 8)}`} />;
        })}
      </G>
      {/* 파란 통 기와 (큰 기와 끝 아래) */}
      {sleeves.map((p, i) => (
        <G key={i} transform={`rotate(-14 ${f1(p.x)} ${f1(p.y)})`}>
          <Ellipse cx={p.x} cy={p.y} rx={14} ry={9} fill={C.sleeve} />
          <Ellipse cx={p.x - 3} cy={p.y + 2} rx={8} ry={6} fill={C.sleeveDark} />
        </G>
      ))}
      {/* 큰 기와 끝 */}
      {caps.map((p, i) => (
        <CapEnd key={i} p={p} r={13} />
      ))}
      {/* 앞줄 꽃 서까래 끝 */}
      {flowers.map((p, i) => (
        <FlowerEnd key={i} p={p} r={11} />
      ))}
      {/* 용마루 */}
      <Path
        d={`M${RIDGE.a.x} ${RIDGE.a.y} L${RIDGE.b.x} ${RIDGE.b.y}`}
        stroke={C.ridge}
        strokeWidth={12}
        strokeLinecap="round"
      />
      <Path
        d={`M${RIDGE.a.x + 2} ${RIDGE.a.y - 4} L${RIDGE.b.x} ${RIDGE.b.y - 4}`}
        stroke={C.ridgeTop}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* 왼쪽 끝 들린 기와 (크고 짙은 타원) */}
      <G transform="rotate(-38 104 126)">
        <Ellipse cx={104} cy={126} rx={17} ry={22} fill={C.cap} stroke={C.capRim} strokeWidth={1} />
        <Ellipse
          cx={104}
          cy={126}
          rx={9}
          ry={12}
          fill="none"
          stroke={C.capPattern}
          strokeWidth={0.9}
        />
        <Ellipse
          cx={104}
          cy={126}
          rx={3.5}
          ry={5}
          fill="none"
          stroke={C.capPattern}
          strokeWidth={0.9}
        />
      </G>
    </Stage>
  );
}

// 풍경: 긴 줄 · 종(점무늬 띠) · 아래 줄 · 물고기. 맨 위(줄 끝)를 중심으로 흔든다
export const BELL = { width: 34, height: 84 } as const;

export function WindBell() {
  return (
    <Svg width={BELL.width} height={BELL.height} viewBox="0 0 34 84">
      <Path d="M17 0 V24" stroke={C.string} strokeWidth={1} />
      <Path d="M7 50 C7 34 11 24 17 24 C23 24 27 34 27 50 Z" fill={C.bronze} />
      <Path d="M3 48 C3 46 5 45 8 45 H26 C29 45 31 46 31 48 V52 H3 Z" fill={C.bronzeDark} />
      <G fill={C.bronzeDot}>
        {[8, 12.5, 17, 21.5, 26].map((x) => (
          <Circle key={x} cx={x} cy={48.5} r={0.9} />
        ))}
      </G>
      <Path d="M17 52 V70" stroke={C.string} strokeWidth={1} />
      <Path d="M7 76 C9 71 19 71 23 75 L30 71 L29 80 L23 77 C19 81 9 81 7 76 Z" fill={C.fish} />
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
