import {
  latestBanners,
  popularPicks,
  sortShips,
  toSearchKeyword,
} from "@/features/coproduction/lib/naruterSections";
import type { CoproductionSummary, NaruterItem } from "@/features/coproduction/types";
import type { Survey } from "@/features/survey/types";

const ship = (id: string, rate: number, extra: Partial<CoproductionSummary> = {}): NaruterItem => ({
  kind: "coproduction",
  data: {
    id,
    status: "recruiting",
    achievementRate: rate,
    price: 1000,
    currentQuantity: 1,
    goalQuantity: 10,
    ...extra,
  } as CoproductionSummary,
});
const survey = (id: string, status: Survey["status"] = "open"): NaruterItem => ({
  kind: "survey",
  data: { id, status } as Survey,
});

describe("나루터 배너 · 인기 줄", () => {
  it("배너는 서버 최신순 그대로, 열린 공동제작 · 수요조사만 최대 5개", () => {
    // 서버가 준 순서 = 최신순(createdAt 내림차순)
    const items = [
      ship("3", 10),
      survey("12"),
      ship("9", 5, { closed: "failed" } as never),
      ship("21", 20),
      survey("4", "cancelled"),
      survey("11"),
      ship("40", 1, { status: "paying" }),
    ];
    expect(latestBanners(items).map((item) => `${item.kind[0]}${item.data.id}`)).toEqual([
      "c3",
      "s12",
      "c21",
      "s11",
    ]);
    expect(latestBanners([...items, ship("50", 1), ship("51", 1), ship("52", 1)], 5)).toHaveLength(
      5,
    );
  });

  it("인기 줄은 모집 중인 배를 달성률 높은 순으로", () => {
    const items = [ship("1", 30), ship("2", 90), ship("3", 60), survey("5")];
    expect(popularPicks(items).map((item) => item.id)).toEqual(["2", "3", "1"]);
  });
});

describe("전체 배 정렬", () => {
  const surveyWith = (id: string, base: number, first: number): NaruterItem => ({
    kind: "survey",
    data: {
      id,
      status: "open",
      baseQuantity: base,
      tiers: [{ minQuantity: first, price: 1 }],
    } as Survey,
  });
  // 서버가 준 순서 = 마감 임박순
  const items = [
    ship("1", 100, { closed: "failed" } as never),
    ship("2", 40),
    surveyWith("7", 9, 10),
    ship("3", 70, { status: "paying" }),
    ship("4", 10, { status: "shipped" }),
    survey("8", "opened"),
  ];
  const ids = (list: NaruterItem[]) => list.map((item) => `${item.kind[0]}${item.data.id}`);

  it("마감 임박순은 서버 순서 그대로 (상태별로 다시 묶거나 거르지 않는다)", () => {
    expect(ids(sortShips(items, "deadline"))).toEqual(["c1", "c2", "s7", "c3", "c4", "s8"]);
  });

  it("인기순은 달성률(수요조사는 첫 구간 대비 수량) 높은 순", () => {
    expect(ids(sortShips(items.slice(1, 4), "popular"))).toEqual(["s7", "c3", "c2"]);
  });
});

describe("나루터 검색어", () => {
  it("앞뒤 공백을 빼고, 비면 보내지 않는다", () => {
    expect(toSearchKeyword("  별해파리 ")).toBe("별해파리");
    expect(toSearchKeyword("   ")).toBeUndefined();
    expect(toSearchKeyword("")).toBeUndefined();
  });

  it("100자까지만 보낸다", () => {
    expect(toSearchKeyword("가".repeat(120))).toHaveLength(100);
  });
});
