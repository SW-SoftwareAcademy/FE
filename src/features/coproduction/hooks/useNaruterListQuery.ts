import { toNaruterItem, FILTER_TO_STATUS } from "@/features/coproduction/lib/mappers";
import type { CoproductionFilter } from "@/features/coproduction/types";
import { useGetProjectsInfinite } from "@/shared/api/generated/project/project";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { STALE_TIME } from "@/shared/api/queryClient";

// 나라를 보내지 않으면 서버가 로그인한 팬의 현재 위치(비로그인은 전체)로 거른다
export default function useNaruterListQuery(filter: CoproductionFilter) {
  return useGetProjectsInfinite(
    { status: FILTER_TO_STATUS[filter], sort: "DEADLINE" },
    {
      query: {
        ...pageInfiniteOptions,
        staleTime: STALE_TIME.short,
        select: (data) => flattenPages(data.pages).map(toNaruterItem),
      },
    },
  );
}
