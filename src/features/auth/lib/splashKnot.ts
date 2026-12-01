// 스플래시 장구매듭 풀림 (Figma 'flash · 최종2 풀림 animation' 342:19237 → 장구매듭 342:19239).
// 가닥 경로·굵기·색·풀리는 시점은 Figma 모션 값을 그대로 옮겼다. 좌표는 390×844 무대 기준.
// 화면 그리기는 SplashOverlay · RopeStrand · HanjiBackground 가 맡고, 여기는 계산만 한다 (테스트 가능)

export const STAGE_WIDTH = 390;
export const STAGE_HEIGHT = 844;
// Figma 타임라인 길이 (가닥이 모두 풀리는 시점은 0.944 × 3.5초)
export const TIMELINE_MS = 3500;

export const KNOT_COLORS = {
  // 홍색 끈: 바탕 · 꼬임 밝은 면 · 꼬임 홈
  terra: { base: "#B05D51", light: "#CF8A7C", groove: "#86433A" },
  // 먹색 끈
  ink: { base: "#323B37", light: "#59665F", groove: "#1C2220" },
} as const;

export type KnotColor = keyof typeof KNOT_COLORS;
export type KnotEase = "linear" | "easeIn" | "easeOut" | "easeInOut";

export interface KnotStrand {
  id: string;
  d: string;
  // Figma 상대 위치 (장구매듭 프레임 기준 이동값)
  x: number;
  y: number;
  width: number;
  color: KnotColor;
  // 풀리기 시작 · 끝 (타임라인 비율), 사라지는 시점, 앞쪽부터 지워지는지
  start: number;
  end: number;
  hide: number;
  ease: KnotEase;
  fromStart: boolean;
}

// Figma 그림자(실제 보이는 선) 15가닥, 그리는 순서 그대로
export const KNOT_STRANDS: KnotStrand[] = [
  {
    id: "342:19241",
    d: "M 0 0 L 0 264 L 22 294",
    x: 184,
    y: -6,
    width: 13,
    color: "terra",
    start: 0.708,
    end: 0.942,
    hide: 0.944,
    ease: "easeInOut",
    fromStart: false,
  },
  {
    id: "342:19244",
    d: "M 22 0 L 22 264 L 0 294",
    x: 184,
    y: -6,
    width: 13,
    color: "ink",
    start: 0.168,
    end: 0.384,
    hide: 0.386,
    ease: "easeIn",
    fromStart: true,
  },
  {
    id: "342:19245",
    d: "M 22 0 L 22 264 L 0 294",
    x: 163,
    y: 590,
    width: 13,
    color: "ink",
    start: 0.798,
    end: 0.942,
    hide: 0.944,
    ease: "easeOut",
    fromStart: true,
  },
  {
    id: "342:19248",
    d: "M 0 0 L 68 52",
    x: 161,
    y: 304,
    width: 10.5,
    color: "terra",
    start: 0.645,
    end: 0.708,
    hide: 0.71,
    ease: "easeIn",
    fromStart: false,
  },
  {
    id: "342:19251",
    d: "M 0 52 L 68 0",
    x: 161,
    y: 304,
    width: 10.5,
    color: "ink",
    start: 0.636,
    end: 0.708,
    hide: 0.71,
    ease: "easeIn",
    fromStart: true,
  },
  {
    id: "342:19254",
    d: "M 0 0 L 80 0",
    x: 155,
    y: 330,
    width: 10.5,
    color: "terra",
    start: 0.591,
    end: 0.654,
    hide: 0.656,
    ease: "easeIn",
    fromStart: false,
  },
  {
    id: "342:19257",
    d: "M 56.83 54.98 L 28.29 40.69 C 19.73 43.86 10.1 41.14 4.47 33.95 C -1.16 26.76 -1.5 16.76 3.62 9.21 C 8.75 1.65 18.17 -1.72 26.93 0.85 C 35.69 3.43 41.78 11.37 41.99 20.5 L 65.81 41.74",
    x: 118,
    y: 271,
    width: 10.5,
    color: "ink",
    start: 0.384,
    end: 0.474,
    hide: 0.476,
    ease: "easeInOut",
    fromStart: true,
  },
  {
    id: "342:19260",
    d: "M 0 41.74 L 23.82 20.5 C 24.03 11.37 30.12 3.43 38.88 0.85 C 47.64 -1.72 57.06 1.65 62.19 9.21 C 67.31 16.76 66.97 26.76 61.34 33.95 C 55.71 41.14 46.08 43.86 37.52 40.69 L 8.98 54.98",
    x: 206.19,
    y: 271,
    width: 10.5,
    color: "terra",
    start: 0.528,
    end: 0.618,
    hide: 0.62,
    ease: "easeInOut",
    fromStart: false,
  },
  {
    id: "342:19263",
    d: "M 93 29 L 38.09 33.2 C 32.79 40.63 23.29 43.78 14.59 41 C 5.9 38.21 0 30.13 0 21 C 0 11.87 5.9 3.79 14.59 1 C 23.29 -1.78 32.79 1.37 38.09 8.8 L 93 13",
    x: 74,
    y: 309,
    width: 10.5,
    color: "ink",
    start: 0.456,
    end: 0.546,
    hide: 0.548,
    ease: "easeInOut",
    fromStart: true,
  },
  {
    id: "342:19266",
    d: "M 0 13 L 54.91 8.8 C 60.21 1.37 69.71 -1.78 78.41 1 C 87.1 3.79 93 11.87 93 21 C 93 30.13 87.1 38.21 78.41 41 C 69.71 43.78 60.21 40.63 54.91 33.2 L 0 29",
    x: 223,
    y: 309,
    width: 10.5,
    color: "terra",
    start: 0.456,
    end: 0.546,
    hide: 0.548,
    ease: "easeInOut",
    fromStart: false,
  },
  {
    id: "342:19269",
    d: "M 65.81 13.24 L 41.99 34.48 C 41.78 43.61 35.69 51.55 26.93 54.13 C 18.17 56.7 8.75 53.33 3.62 45.77 C -1.5 38.22 -1.16 28.22 4.47 21.03 C 10.1 13.84 19.73 11.12 28.29 14.29 L 56.83 0",
    x: 118,
    y: 334.02,
    width: 10.5,
    color: "ink",
    start: 0.528,
    end: 0.618,
    hide: 0.62,
    ease: "easeInOut",
    fromStart: true,
  },
  {
    id: "342:19272",
    d: "M 8.98 0 L 37.52 14.29 C 46.08 11.12 55.71 13.84 61.34 21.03 C 66.97 28.22 67.31 38.22 62.19 45.77 C 57.06 53.33 47.64 56.7 38.88 54.13 C 30.12 51.55 24.03 43.61 23.82 34.48 L 0 13.24",
    x: 206.19,
    y: 334.02,
    width: 10.5,
    color: "terra",
    start: 0.384,
    end: 0.474,
    hide: 0.476,
    ease: "easeInOut",
    fromStart: false,
  },
  {
    id: "342:19275",
    d: "M 0 0 L 22 28 L 15 106",
    x: 184,
    y: 374,
    width: 13,
    color: "ink",
    start: 0.708,
    end: 0.798,
    hide: 0.8,
    ease: "linear",
    fromStart: true,
  },
  {
    id: "342:19278",
    d: "M 22 0 L 0 28 L 7 106",
    x: 184,
    y: 374,
    width: 13,
    color: "terra",
    start: 0.258,
    end: 0.384,
    hide: 0.386,
    ease: "easeInOut",
    fromStart: false,
  },
  {
    id: "342:19280",
    d: "M 0 0 L 0 264 L 22 294",
    x: 206,
    y: 589,
    width: 13,
    color: "terra",
    start: 0.114,
    end: 0.258,
    hide: 0.26,
    ease: "easeInOut",
    fromStart: false,
  },
];

export type Point = readonly [number, number];

// M · L · C 만 쓰는 경로를 촘촘한 점으로 펼친다 (곡선은 조각 길이에 맞춰 나눔)
export const samplePath = (d: string, dx = 0, dy = 0, step = 1.5): Point[] => {
  const tokens = d.match(/[MLC]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  const points: Point[] = [];
  let i = 0;
  let cur: Point = [0, 0];
  const num = () => Number(tokens[i++]);
  const push = (p: Point) => points.push([p[0] + dx, p[1] + dy]);

  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") {
      cur = [num(), num()];
      push(cur);
    } else if (cmd === "L") {
      const to: Point = [num(), num()];
      const n = Math.max(1, Math.ceil(Math.hypot(to[0] - cur[0], to[1] - cur[1]) / step));
      for (let k = 1; k <= n; k++) {
        push([cur[0] + ((to[0] - cur[0]) * k) / n, cur[1] + ((to[1] - cur[1]) * k) / n]);
      }
      cur = to;
    } else if (cmd === "C") {
      const c1: Point = [num(), num()];
      const c2: Point = [num(), num()];
      const to: Point = [num(), num()];
      const rough =
        Math.hypot(c1[0] - cur[0], c1[1] - cur[1]) +
        Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) +
        Math.hypot(to[0] - c2[0], to[1] - c2[1]);
      const n = Math.max(2, Math.ceil(rough / step));
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        const u = 1 - t;
        push([
          u * u * u * cur[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * to[0],
          u * u * u * cur[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * to[1],
        ]);
      }
      cur = to;
    }
  }
  return points;
};

// 끈 가장자리를 따라가는 평행선 (꼬임 줄무늬를 양쪽에 엇갈려 그리려고)
export const offsetPolyline = (points: Point[], distance: number): Point[] =>
  points.map((p, index) => {
    const prev = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    const tx = next[0] - prev[0];
    const ty = next[1] - prev[1];
    const len = Math.hypot(tx, ty) || 1;
    return [p[0] - (ty / len) * distance, p[1] + (tx / len) * distance] as Point;
  });

export const polylineLength = (points: Point[]) =>
  points.reduce(
    (sum, p, index) =>
      index === 0 ? 0 : sum + Math.hypot(p[0] - points[index - 1][0], p[1] - points[index - 1][1]),
    0,
  );

export const toPathData = (points: Point[]) =>
  points
    .map((p, index) => `${index === 0 ? "M" : "L"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
    .join("");

// 지금 남아 있는 구간 (가닥 길이 대비 0~1). 앞쪽부터 풀리면 시작점이, 아니면 끝점이 줄어든다
export const visibleRange = (progress: number, fromStart: boolean) => {
  "worklet";
  return fromStart ? { from: progress, to: 1 } : { from: 0, to: 1 - progress };
};

// [from, to] 구간만 보이는 점선. pattern 이 있으면 그 구간 안에 dash·gap 무늬를 그린다 (무늬는 경로에 고정)
export const trimDash = (
  length: number,
  from: number,
  to: number,
  pattern?: { dash: number; gap: number; phase: number },
) => {
  "worklet";
  const start = from * length;
  const end = to * length;
  if (end - start <= 0.01) return `0 ${length + 1}`;
  if (!pattern) return `0 ${start} ${end - start} ${length + 1}`;

  const period = pattern.dash + pattern.gap;
  const parts: number[] = [0];
  let cursor = 0;
  let pos = Math.floor((start - pattern.phase) / period) * period + pattern.phase;
  while (pos < end) {
    const a = Math.max(pos, start);
    const b = Math.min(pos + pattern.dash, end);
    if (b > a) {
      parts.push(a - cursor, b - a);
      cursor = b;
    }
    pos += period;
  }
  parts.push(length + 1 - cursor);
  // parts 는 0(dash) 으로 시작해 gap · dash 가 번갈아 온다
  return parts.map((value) => Math.max(0, value).toFixed(2)).join(" ");
};

// 끈 꼬임 결: 끈을 비스듬히 가로지르는 짧은 선을 일정 간격으로 놓는다 (밧줄 사진의 꼬인 가닥처럼).
// [가닥 위치(0~1), x1, y1, x2, y2] 를 이어 붙인 평평한 배열로 돌려준다 (UI 스레드로 넘기기 쉽게)
export const twistSegments = (
  points: Point[],
  width: number,
  options: { period: number; slant: number; inset: number; shift?: number },
) => {
  const lengths = [0];
  for (let index = 1; index < points.length; index++) {
    lengths.push(
      lengths[index - 1] +
        Math.hypot(
          points[index][0] - points[index - 1][0],
          points[index][1] - points[index - 1][1],
        ),
    );
  }
  const total = lengths[lengths.length - 1];
  if (total <= 0) return [];

  // 길이 s 위치의 점과 진행 방향
  let cursor = 0;
  const at = (s: number) => {
    while (cursor < lengths.length - 2 && lengths[cursor + 1] < s) cursor++;
    while (cursor > 0 && lengths[cursor] > s) cursor--;
    const a = points[cursor];
    const b = points[Math.min(points.length - 1, cursor + 1)];
    const span = lengths[cursor + 1] - lengths[cursor] || 1;
    const t = Math.min(1, Math.max(0, (s - lengths[cursor]) / span));
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const len = Math.hypot(tx, ty) || 1;
    return { x: a[0] + tx * t, y: a[1] + ty * t, nx: -ty / len, ny: tx / len };
  };

  const half = width / 2 - options.inset;
  const reach = options.slant / 2;
  const flat: number[] = [];
  for (
    let s = options.period / 2 + (options.shift ?? 0);
    s + reach < total && s - reach > 0;
    s += options.period
  ) {
    cursor = 0;
    const p1 = at(s - reach);
    const p2 = at(s + reach);
    flat.push(
      s / total,
      p1.x + p1.nx * half,
      p1.y + p1.ny * half,
      p2.x - p2.nx * half,
      p2.y - p2.ny * half,
    );
  }
  return flat;
};

// 지금 보이는 구간 [from, to] 안의 꼬임 선만 이어 그린 경로
export const segmentsPath = (flat: number[], from: number, to: number) => {
  "worklet";
  let d = "";
  for (let index = 0; index < flat.length; index += 5) {
    const s = flat[index];
    if (s < from || s > to) continue;
    d += `M${flat[index + 1].toFixed(1)} ${flat[index + 2].toFixed(1)}L${flat[index + 3].toFixed(1)} ${flat[index + 4].toFixed(1)}`;
  }
  // 비면 화면 밖 한 점 (둥근 끝 점이 보이지 않게)
  return d || "M-20 -20";
};

// ── 끊긴 조각 잇기 ─────────────────────────────────────────────────────────
// Figma 는 가닥을 조각으로 그려 사이가 비어 있다. 실제 장구매듭처럼 홍색 끈 · 먹색 끈이 각각 한 줄로
// 매듭을 지나가도록 조각 끝끼리 곡선으로 잇는다 (아래 꼬리는 로고 뒤로 지나간다)
type End = "start" | "end";
type Link = { from: [string, End]; to: [string, End] };

const link = (from: string, fromEnd: End, to: string, toEnd: End): Link => ({
  from: [`342:${from}`, fromEnd],
  to: [`342:${to}`, toEnd],
});

// 끈이 지나가는 순서: 위 줄 → 고 · 고 · 고 → 가운데 엮음 → 아래 줄 → (로고 뒤) → 꼬리
export const KNOT_LINKS: Link[] = [
  // 홍색: 위 왼쪽 줄 → 오른쪽 위 고 → 오른쪽 끝 고 → 오른쪽 아래 고 → 엮음 1(거꾸로) → 엮음 3 → 아래 오른쪽 줄 → 꼬리
  link("19241", "end", "19260", "start"),
  link("19260", "end", "19266", "start"),
  link("19266", "end", "19272", "start"),
  link("19272", "end", "19248", "end"),
  link("19248", "start", "19254", "start"),
  link("19254", "end", "19278", "start"),
  link("19278", "end", "19280", "start"),
  // 먹색: 위 오른쪽 줄 → 왼쪽 위 고(거꾸로) → 왼쪽 끝 고(거꾸로) → 왼쪽 아래 고(거꾸로) → 엮음 2 → 아래 왼쪽 줄 → 꼬리
  link("19244", "end", "19257", "end"),
  link("19257", "start", "19263", "end"),
  link("19263", "start", "19269", "end"),
  link("19269", "start", "19251", "start"),
  link("19251", "end", "19275", "start"),
  link("19275", "end", "19245", "start"),
];

const unit = (x: number, y: number) => {
  const len = Math.hypot(x, y) || 1;
  return [x / len, y / len] as const;
};

// 조각 끝점과, 그 끝에서 바깥으로 나가는 방향
const endpoint = (strand: KnotStrand, end: End) => {
  const points = samplePath(strand.d, strand.x, strand.y);
  const tip = end === "start" ? points[0] : points[points.length - 1];
  // 끝에서 2~3점 안쪽을 보면 방향이 안정적이다
  const inner =
    end === "start"
      ? points[Math.min(3, points.length - 1)]
      : points[Math.max(0, points.length - 4)];
  const out = unit(tip[0] - inner[0], tip[1] - inner[1]);
  return { tip, out };
};

// 두 조각 끝을 잇는 곡선 가닥. 이웃 중 먼저 풀리는 조각의 타이밍을 따라 같이 풀린다
export const buildBridges = (strands: KnotStrand[] = KNOT_STRANDS, links: Link[] = KNOT_LINKS) => {
  const byId = new Map(strands.map((strand) => [strand.id, strand]));
  return links.map(({ from, to }, index): KnotStrand => {
    const a = byId.get(from[0]);
    const b = byId.get(to[0]);
    if (!a || !b) throw new Error(`매듭 조각을 찾지 못했어요: ${from[0]} · ${to[0]}`);
    const start = endpoint(a, from[1]);
    const finish = endpoint(b, to[1]);
    const gap = Math.hypot(finish.tip[0] - start.tip[0], finish.tip[1] - start.tip[1]);
    const handle = Math.max(6, gap * 0.45);
    const c1 = [start.tip[0] + start.out[0] * handle, start.tip[1] + start.out[1] * handle];
    const c2 = [finish.tip[0] + finish.out[0] * handle, finish.tip[1] + finish.out[1] * handle];
    const earlier = a.start <= b.start ? a : b;
    const f = (n: number) => n.toFixed(2);
    return {
      id: `bridge-${index}`,
      d: `M ${f(start.tip[0])} ${f(start.tip[1])} C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(finish.tip[0])} ${f(finish.tip[1])}`,
      x: 0,
      y: 0,
      width: Math.min(a.width, b.width),
      color: a.color,
      start: earlier.start,
      end: earlier.end,
      hide: earlier.hide,
      ease: earlier.ease,
      // 먼저 풀리는 쪽으로 끌려 들어가듯 그쪽 끝부터 지운다
      fromStart: earlier === a,
    };
  });
};

// 그리는 순서: 잇는 곡선을 먼저(아래), 조각을 위에 얹어 이음매를 조각 끝이 덮게
export const KNOT_PIECES: KnotStrand[] = [...buildBridges(), ...KNOT_STRANDS];

// 고정된 씨앗으로 만드는 난수 (한지 섬유 모양이 매번 같게)
export const seededRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
};
