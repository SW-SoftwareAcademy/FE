import { useEffect } from "react";
import { toNaruterItem } from "@/features/coproduction/lib/mappers";
import { useGetProjectsInfinite } from "@/shared/api/generated/project/project";
import type { GetProjectsStatus } from "@/shared/api/generated/model";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { STALE_TIME } from "@/shared/api/queryClient";

// 상태별 배 목록 (마감 임박순). 검색 · 인기순 정렬 · 마감 거르기를 앱에서 하므로
// loadAll 이면 남은 페이지를 끝까지 불러 둔다 (목록이 작다)
export default function useShipListQuery(
  status: GetProjectsStatus,
  { enabled = true, loadAll = false }: { enabled?: boolean; loadAll?: boolean } = {},
) {
  const query = useGetProjectsInfinite(
    { status, sort: "DEADLINE" },
    {
      query: {
        ...pageInfiniteOptions,
        enabled,
        staleTime: STALE_TIME.short,
        select: (data) => flattenPages(data.pages).map(toNaruterItem),
      },
    },
  );
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  useEffect(() => {
    if (enabled && loadAll && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [enabled, loadAll, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return query;
}
