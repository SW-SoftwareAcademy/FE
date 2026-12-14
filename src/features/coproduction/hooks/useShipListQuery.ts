import { keepPreviousData } from "@tanstack/react-query";
import { useEffect } from "react";
import { toNaruterItem } from "@/features/coproduction/lib/mappers";
import { useGetProjectsInfinite } from "@/shared/api/generated/project/project";
import type { GetProjectsStatus } from "@/shared/api/generated/model";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { STALE_TIME } from "@/shared/api/queryClient";

// 상태별 배 목록 (서버 status 필터 · sort=DEADLINE 순서 그대로). keyword 가 있으면 서버가 제목 · 작가명으로 거른다.
// 인기순 정렬은 앱에서 하므로 loadAll 이면 남은 페이지를 끝까지 불러 둔다 (목록이 작다)
export default function useShipListQuery(
  status: GetProjectsStatus,
  {
    enabled = true,
    loadAll = false,
    keyword,
  }: { enabled?: boolean; loadAll?: boolean; keyword?: string } = {},
) {
  const query = useGetProjectsInfinite(
    { status, sort: "DEADLINE", ...(keyword ? { keyword } : {}) },
    {
      query: {
        ...pageInfiniteOptions,
        enabled,
        staleTime: STALE_TIME.short,
        // 검색어를 바꾸는 동안 이전 결과를 그대로 보여 준다
        placeholderData: keyword ? keepPreviousData : undefined,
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
