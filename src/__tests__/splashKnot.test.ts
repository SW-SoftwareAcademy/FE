import {
  buildBridges,
  KNOT_LINKS,
  KNOT_PIECES,
  KNOT_STRANDS,
  polylineLength,
  samplePath,
  TIMELINE_MS,
  trimDash,
  visibleRange,
} from "@/features/auth/lib/splashKnot";

const sum = (dash: string) => dash.split(" ").reduce((total, value) => total + Number(value), 0);

describe("스플래시 매듭", () => {
  it("Figma 15가닥, 모두 타임라인 안에서 풀린다", () => {
    expect(KNOT_STRANDS).toHaveLength(15);
    for (const strand of KNOT_STRANDS) {
      expect(strand.start).toBeLessThan(strand.end);
      expect(strand.end).toBeLessThanOrEqual(strand.hide);
      expect(strand.hide).toBeLessThan(1);
    }
    expect(TIMELINE_MS).toBe(3500);
  });

  it("경로를 점으로 펼치면 길이가 맞다 (직선 · 꺾은선)", () => {
    expect(polylineLength(samplePath("M 0 0 L 80 0"))).toBeCloseTo(80, 1);
    expect(polylineLength(samplePath("M 0 0 L 0 264 L 22 294"))).toBeCloseTo(
      264 + Math.hypot(22, 30),
      1,
    );
    const [first] = samplePath("M 0 0 L 10 0", 5, 7);
    expect(first).toEqual([5, 7]);
  });

  it("앞쪽부터 · 뒤쪽부터 풀리는 구간", () => {
    expect(visibleRange(0.25, true)).toEqual({ from: 0.25, to: 1 });
    expect(visibleRange(0.25, false)).toEqual({ from: 0, to: 0.75 });
  });

  it("점선 배열은 짝수 개이고 전체 길이를 덮는다", () => {
    const plain = trimDash(100, 0.2, 0.8);
    // 숨김 0 → 앞 20 비움 → 60 보임 → 나머지 비움
    const [dash0, gap1, dash1, gap2] = plain.split(" ").map(Number);
    expect([dash0, gap1, dash1, gap2].map(Math.round)).toEqual([0, 20, 60, 101]);
    const patterned = trimDash(100, 0.1, 0.9, { dash: 2.6, gap: 3.4, phase: 0 });
    const parts = patterned.split(" ").map(Number);
    expect(parts.length % 2).toBe(0);
    expect(parts.every((value) => value >= 0)).toBe(true);
    expect(sum(patterned)).toBeCloseTo(101, 1);
    expect(trimDash(100, 0.5, 0.5)).toBe("0 101");
  });

  it("끊긴 조각을 곡선으로 이어 홍색 · 먹색 끈이 한 줄로 지나간다", () => {
    const bridges = buildBridges();
    expect(bridges).toHaveLength(KNOT_LINKS.length);
    expect(KNOT_PIECES).toHaveLength(KNOT_STRANDS.length + KNOT_LINKS.length);
    const byId = new Map(KNOT_STRANDS.map((strand) => [strand.id, strand]));
    const tipOf = (id: string, end: "start" | "end") => {
      const strand = byId.get(id)!;
      const points = samplePath(strand.d, strand.x, strand.y);
      return end === "start" ? points[0] : points[points.length - 1];
    };
    bridges.forEach((bridge, index) => {
      const { from, to } = KNOT_LINKS[index];
      const points = samplePath(bridge.d);
      const [sx, sy] = tipOf(from[0], from[1]);
      const [ex, ey] = tipOf(to[0], to[1]);
      expect(Math.hypot(points[0][0] - sx, points[0][1] - sy)).toBeLessThan(0.05);
      const last = points[points.length - 1];
      expect(Math.hypot(last[0] - ex, last[1] - ey)).toBeLessThan(0.05);
      // 같은 색 끈끼리만 잇는다
      expect(byId.get(from[0])!.color).toBe(byId.get(to[0])!.color);
    });
  });
});
