import { LOGO_FRAME, LOGO_PIECES, roundedRectPath } from "@/features/auth/lib/splashLogo";

describe("스플래시 로고 조각", () => {
  it("Figma 26조각이 로고 틀 안에 있고, 모두 타임라인 안에서 사라진다", () => {
    expect(LOGO_PIECES).toHaveLength(26);
    for (const piece of LOGO_PIECES) {
      expect(piece.x).toBeGreaterThanOrEqual(0);
      expect(piece.y).toBeGreaterThanOrEqual(0);
      expect(piece.x + piece.w).toBeLessThanOrEqual(LOGO_FRAME.width + 0.01);
      expect(piece.y + piece.h).toBeLessThanOrEqual(LOGO_FRAME.height + 0.01);
      expect(piece.start).toBeLessThan(piece.end);
      expect(piece.end).toBeLessThan(1);
      expect(piece.shapes.length).toBeGreaterThan(0);
    }
  });

  it("모서리 둥글기가 있는 곳만 호(A)로 그린다", () => {
    expect(roundedRectPath(0, 0, 10, 10)).not.toContain("A");
    const top = roundedRectPath(0, 0, 30, 14, [4, 4, 0, 0]);
    expect(top.match(/A/g)).toHaveLength(2);
    expect(top.startsWith("M4 0")).toBe(true);
  });
});
