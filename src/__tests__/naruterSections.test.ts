import { latestBanners, popularPicks } from "@/features/coproduction/lib/naruterSections";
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
  it("배너는 열린 것만, 최근(id 큰) 순으로 공동제작 · 수요조사를 번갈아 최대 5개", () => {
    const items = [
      ship("3", 10),
      ship("21", 20),
      ship("9", 5, { closed: "failed" } as never),
      survey("11"),
      survey("12"),
      survey("4", "cancelled"),
      ship("40", 1, { status: "paying" }),
    ];
    expect(latestBanners(items).map((item) => `${item.kind[0]}${item.data.id}`)).toEqual([
      "c21",
      "s12",
      "c3",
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
