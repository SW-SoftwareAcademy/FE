import { bellAngle, CYCLE, HIT_AT, ringPulse, tigerPose } from "@/features/news/lib/bannerMotion";

// 1ms 간격으로 따라가며 한 번에 튀는 값이 없는지 (반복 이음매 포함) 본다
const maxStep = (f: (t: number) => number) => {
  let max = 0;
  for (let t = 1; t <= CYCLE; t++) max = Math.max(max, Math.abs(f(t) - f(t - 1)));
  // 반복이 다시 시작되는 이음매
  max = Math.max(max, Math.abs(f(0) - f(CYCLE)));
  return max;
};

describe("소식 배너 움직임", () => {
  it("호랑이 높이 · 기울기 · 늘어남이 끊기지 않는다", () => {
    expect(maxStep((t) => tigerPose(t).y)).toBeLessThan(0.6);
    expect(maxStep((t) => tigerPose(t).rotate)).toBeLessThan(0.2);
    expect(maxStep((t) => tigerPose(t).scaleY)).toBeLessThan(0.01);
  });

  it("호랑이는 꼭대기에서 풍경을 친다", () => {
    expect(tigerPose(HIT_AT).y).toBeLessThan(-17);
    expect(tigerPose(0).y).toBeCloseTo(0, 1);
  });

  it("풍경은 맞은 뒤 크게 흔들렸다 반복 전에 잦아든다", () => {
    expect(maxStep(bellAngle)).toBeLessThan(1);
    const peak = Math.max(
      ...Array.from({ length: 400 }, (_, d) => Math.abs(bellAngle(HIT_AT + d))),
    );
    expect(peak).toBeGreaterThan(12);
    expect(Math.abs(bellAngle(CYCLE) - bellAngle(0))).toBeLessThan(1);
  });

  it("울림 선은 맞는 순간에만", () => {
    expect(ringPulse(HIT_AT - 10).opacity).toBe(0);
    expect(ringPulse(HIT_AT + 1).opacity).toBeGreaterThan(0.9);
    expect(ringPulse(HIT_AT + 800).opacity).toBe(0);
  });
});
