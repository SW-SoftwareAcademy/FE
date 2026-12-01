// 소식 배너 움직임 곡선. 시계 하나(0 → CYCLE ms 반복)에서 모든 위치를 계산해 서로 박자가 맞고,
// 키프레임 대신 물리처럼 이어지는 곡선(포물선 점프 · 감쇠 진자 · 스프링 착지)이라 끊김이 없다

export const CYCLE = 3600;
const ANTIC_START = 1500;
const SWAT_START = 1800;
const SWAT_PEAK = 2020;
const HOP_END = 2360;
const SWAT_ANGLE = 100;
// 앞발이 가장 높이 올라간 순간 풍경 물고기를 친다
export const HIT_AT = SWAT_PEAK - 10;

const clamp01 = (x: number) => {
  "worklet";
  return Math.min(1, Math.max(0, x));
};
const easeInOut = (x: number) => {
  "worklet";
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
// 반복 주기(CYCLE)를 나누어떨어지는 주기의 사인 → 반복 이음매가 없다
const wave = (t: number, period: number) => {
  "worklet";
  return Math.sin((t / period) * Math.PI * 2);
};
// t 이후 감쇠 진동 (t 전에는 0)
const ring = (t: number, from: number, amp: number, decay: number, period: number) => {
  "worklet";
  if (t < from) return 0;
  const d = t - from;
  return amp * Math.exp(-d / decay) * Math.sin((d / period) * Math.PI * 2);
};

export interface TigerRig {
  hop: number;
  lean: number;
  scaleX: number;
  scaleY: number;
  swatArm: number;
  restArm: number;
  head: number;
  tail: number;
  blink: number;
}

// 호랑이 동작 (각도는 도, 시계 방향이 +):
// 숨쉬기 · 꼬리 흔들기 · 눈 깜빡임 → 웅크리며 팔을 뒤로(준비) → 몸을 뻗어 살짝 뛰며 앞발로 위를 휙(타격)
// → 팔이 스프링처럼 되돌아오고 착지 · 꼬리와 머리가 한 박자 늦게 따라 흔들림
export const tigerRig = (t: number): TigerRig => {
  "worklet";
  const breath = wave(t, CYCLE / 2) * 0.012;
  const antic = easeInOut(clamp01((t - ANTIC_START) / (SWAT_START - ANTIC_START)));
  const release = easeInOut(clamp01((t - SWAT_START) / (SWAT_PEAK - SWAT_START)));
  const settle = t >= SWAT_PEAK ? 1 : 0;

  // 앞발: 준비 때 뒤로 -25 → 타격 때 +100(왼쪽 옆으로 뻗음) → 감쇠하며 0 으로
  let swatArm = -25 * antic * (1 - release) + SWAT_ANGLE * release;
  if (settle) {
    const d = t - SWAT_PEAK;
    const back = easeInOut(clamp01(d / 520));
    swatArm = SWAT_ANGLE * (1 - back) + ring(t, SWAT_PEAK, 10, 160, 260);
  }

  // 몸: 준비 때 뒤로 기울며 웅크림 → 앞으로 뻗으며 살짝 뜀 → 착지 스프링
  const hopP = clamp01((t - SWAT_START) / (HOP_END - SWAT_START));
  const hop = 3 * antic * (1 - release) - 9 * Math.sin(Math.PI * hopP) * (t < HOP_END ? 1 : 0);
  const lean =
    5 * antic * (1 - release) - 6 * release * (1 - easeInOut(clamp01((t - SWAT_PEAK) / 600)));
  const land = ring(t, HOP_END, 0.09, 120, 300);
  const squash = 0.08 * antic * (1 - release) - 0.06 * release * (1 - hopP) + Math.abs(land);

  return {
    hop,
    lean,
    scaleX: 1 + squash * 0.6 - breath * 0.4,
    scaleY: 1 - squash + breath,
    swatArm,
    restArm:
      wave(t, CYCLE / 2) * 3 - 12 * release * (1 - easeInOut(clamp01((t - SWAT_PEAK) / 500))),
    // 풍경 쪽을 올려다보다가 맞힌 뒤 고개를 살짝 흔든다
    head:
      -6 +
      wave(t, CYCLE) * 2 -
      6 * antic * (1 - easeInOut(clamp01((t - SWAT_PEAK) / 700))) +
      ring(t, HIT_AT + 60, 5, 220, 320),
    // 꼬리는 늘 살랑이고, 타격 뒤 한 박자 늦게 크게
    tail: wave(t, CYCLE / 2) * 9 + ring(t, HIT_AT + 120, 16, 420, 700),
    // 눈 깜빡임 (두 번)
    blink:
      1 -
      0.92 * Math.max(0, Math.sin(clamp01((t - 700) / 150) * Math.PI)) -
      0.92 * Math.max(0, Math.sin(clamp01((t - 3050) / 150) * Math.PI)),
  };
};

// 풍경: 늘 바람에 살짝 흔들리다가, 맞으면 크게 흔들렸다 감쇠
export const bellAngle = (t: number) => {
  "worklet";
  const wind = Math.sin((t / (CYCLE / 2)) * Math.PI * 2) * 1.6;
  if (t < HIT_AT) return wind;
  const d = t - HIT_AT;
  return wind + 24 * Math.exp(-d / 440) * Math.sin((d / 640) * Math.PI * 2);
};

// 맞는 순간 번지는 울림 선 (투명도 · 크기)
export const ringPulse = (t: number) => {
  "worklet";
  const d = t - HIT_AT;
  if (d < 0 || d > 700) return { opacity: 0, scale: 0.8 };
  const p = d / 700;
  return { opacity: Math.pow(1 - p, 1.5), scale: 0.8 + p * 0.5 };
};
