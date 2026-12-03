import { useMemo } from "react";
import { toNaruterItem } from "@/features/coproduction/lib/mappers";
import { latestBanners, popularPicks } from "@/features/coproduction/lib/naruterSections";
import { useGetProjects } from "@/shared/api/generated/project/project";
import { STALE_TIME } from "@/shared/api/queryClient";

// 맨 위 배너는 상태 구분 없이 최신순(LATEST) 한 번으로 수요조사 · 공동제작을 함께 받고,
// 인기 줄은 모집 중인 배를 따로 불러 고른다 (전체 목록 첫 페이지엔 마감된 배가 섞인다)
const SECTION_SIZE = 50;

export default function useNaruterSectionsQuery(enabled: boolean) {
  const options = { query: { enabled, staleTime: STALE_TIME.short } };
  const latest = useGetProjects({ sort: "LATEST", size: SECTION_SIZE }, options);
  const recruiting = useGetProjects(
    { status: "RECRUITING", sort: "DEADLINE", size: SECTION_SIZE },
    options,
  );

  return useMemo(
    () => ({
      banners: latestBanners((latest.data?.content ?? []).map(toNaruterItem)),
      popular: popularPicks((recruiting.data?.content ?? []).map(toNaruterItem)),
    }),
    [latest.data, recruiting.data],
  );
}
