// 소식 배너 움직임 곡선. 시계 하나(0 → CYCLE ms 반복)에서 모든 위치를 계산해 서로 박자가 맞고,
// 키프레임 대신 물리처럼 이어지는 곡선(포물선 점프 · 감쇠 진자 · 스프링 착지)이라 끊김이 없다

export const CYCLE = 3600;
const IDLE_END = 1400;
const CROUCH = 300;
const AIR = 560;
const TAKEOFF = IDLE_END + CROUCH;
const LAND = TAKEOFF + AIR;
// 점프 꼭대기에서 앞발로 풍경 물고기를 친다
export const HIT_AT = TAKEOFF + AIR / 2;

const clamp01 = (x: number) => {
  "worklet";
  return Math.min(1, Math.max(0, x));
};
const easeInOut = (x: number) => {
  "worklet";
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};

export interface TigerPose {
  y: number;
  rotate: number;
  scaleX: number;
  scaleY: number;
}

// 호랑이: 숨쉬기 → 웅크림(준비) → 포물선 점프(위로 늘어남) → 착지 스프링(눌렸다 살짝 튀며 가라앉음)
export const tigerPose = (t: number, jumpHeight = 18): TigerPose => {
  "worklet";
  // 늘 깔리는 숨쉬기 (주기를 CYCLE 의 약수로 해 반복 이음매가 없다)
  const breath = Math.sin((t / (CYCLE / 2)) * Math.PI * 2) * 0.012;
  let y = 0;
  let rotate = 0;
  let squash = 0;

  if (t >= IDLE_END && t < TAKEOFF) {
    // 웅크리기
    squash = easeInOut(clamp01((t - IDLE_END) / CROUCH)) * 0.1;
    y = squash * 14;
  } else if (t >= TAKEOFF && t < LAND) {
    const p = (t - TAKEOFF) / AIR;
    // 포물선, 뛰어오르는 순간 위로 늘어났다가 공중에서 원래대로
    y = -4 * jumpHeight * p * (1 - p);
    const stretch = -0.09 * Math.pow(1 - p, 2) + 0.03 * Math.pow(p, 3);
    // 웅크림 → 늘어남을 한 프레임에 바꾸지 않고 잠깐 섞어서 넘긴다
    const k = easeInOut(clamp01(p / 0.15));
    squash = 0.1 * (1 - k) + stretch * k;
    y += 1.4 * (1 - k);
    rotate = -7 * Math.sin(Math.PI * p);
  } else if (t >= LAND) {
    // 착지: 감쇠 스프링 (공중 끝 모양에서 이어서 눌렸다 살짝 튀며 가라앉음)
    const d = t - LAND;
    squash = 0.13 * Math.exp(-d / 110) * Math.sin((d + 12) / 55);
    y = squash * 10;
  }
  return { y, rotate, scaleX: 1 + squash * 0.6 - breath * 0.4, scaleY: 1 - squash + breath };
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
