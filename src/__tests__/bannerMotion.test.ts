import {
  bellAngle,
  CYCLE,
  HIT_AT,
  ringPulse,
  type TigerRig,
  tigerRig,
} from "@/features/news/lib/bannerMotion";

// 1ms 간격으로 따라가며 한 번에 튀는 값이 없는지 (반복 이음매 포함) 본다
const maxStep = (f: (t: number) => number) => {
  let max = 0;
  for (let t = 1; t <= CYCLE; t++) max = Math.max(max, Math.abs(f(t) - f(t - 1)));
  max = Math.max(max, Math.abs(f(0) - f(CYCLE)));
  return max;
};
const part = (key: keyof TigerRig) => (t: number) => tigerRig(t)[key];

describe("소식 배너 움직임", () => {
  it("호랑이 부위가 끊기지 않고 이어진다", () => {
    expect(maxStep(part("hop"))).toBeLessThan(0.3);
    expect(maxStep(part("lean"))).toBeLessThan(0.3);
    expect(maxStep(part("scaleY"))).toBeLessThan(0.01);
    expect(maxStep(part("head"))).toBeLessThan(0.3);
    expect(maxStep(part("tail"))).toBeLessThan(0.4);
    expect(maxStep(part("restArm"))).toBeLessThan(0.3);
    // 앞발 휘두르기는 빠르지만 프레임(16ms) 사이 30도 넘게 튀지 않는다
    expect(maxStep(part("swatArm")) * 16).toBeLessThan(30);
  });

  it("앞발이 가장 높이 올라간 순간 풍경을 친다", () => {
    expect(tigerRig(HIT_AT).swatArm).toBeGreaterThan(115);
    expect(tigerRig(0).swatArm).toBeCloseTo(0, 0);
    expect(tigerRig(CYCLE - 1).swatArm).toBeCloseTo(0, 0);
  });

  it("눈을 깜빡인다", () => {
    expect(tigerRig(775).blink).toBeLessThan(0.2);
    expect(tigerRig(300).blink).toBe(1);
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
