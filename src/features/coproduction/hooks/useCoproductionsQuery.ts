import { toCoproductionSummary } from "@/features/coproduction/lib/mappers";
import { useGetProjects } from "@/shared/api/generated/project/project";
import { STALE_TIME } from "@/shared/api/queryClient";

// 모집 중인 배 첫 페이지 (상세 하단 "작가의 다른 배" 용)
export default function useCoproductionsQuery() {
  return useGetProjects(
    { status: "RECRUITING", sort: "DEADLINE" },
    {
      query: {
        staleTime: STALE_TIME.default,
        select: (data) =>
          (data.content ?? []).filter((item) => item.type !== "SURVEY").map(toCoproductionSummary),
      },
    },
  );
}
