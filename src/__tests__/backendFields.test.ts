import { toCoproductionSummary } from "@/features/coproduction/lib/mappers";
import { toCoproductionRanking } from "@/features/ranking/lib/mappers";
import type { ProjectListItem, RankingResponsesProjects } from "@/shared/api/generated/model";

describe("백엔드에 추가된 필드 반영", () => {
  it("공동제작 목록은 artistId 를 그대로 쓴다", () => {
    const item = { projectId: 3, artistId: 12, artistName: "한지", status: "RECRUITING" };
    expect(toCoproductionSummary(item as ProjectListItem).artistId).toBe("12");
  });

  it("인기 공동제작 랭킹은 달성률을 받는다", () => {
    const data = {
      rankings: [
        {
          rank: 1,
          project: { projectId: 3, title: "엽서", achievementRate: 104, goalQuantity: 45 },
        },
      ],
    } as RankingResponsesProjects;
    expect(toCoproductionRanking(data).entries[0]?.achievementRate).toBe(104);
  });
});
