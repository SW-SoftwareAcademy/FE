import { useMemo } from "react";
import { toNaruterItem } from "@/features/coproduction/lib/mappers";
import { latestBanners, popularPicks } from "@/features/coproduction/lib/naruterSections";
import { useGetProjects } from "@/shared/api/generated/project/project";
import { STALE_TIME } from "@/shared/api/queryClient";

// 아래 전체 목록은 마감 임박순이라 첫 페이지에 이미 마감된 배가 먼저 온다.
// 맨 위 배너 · 인기 줄은 지금 열려 있는 모집 중 배와 수요조사를 따로 불러와 고른다
const SECTION_SIZE = 50;

export default function useNaruterSectionsQuery(enabled: boolean) {
  const options = { query: { enabled, staleTime: STALE_TIME.short } };
  const recruiting = useGetProjects(
    { status: "RECRUITING", sort: "DEADLINE", size: SECTION_SIZE },
    options,
  );
  const surveys = useGetProjects(
    { status: "SURVEY", sort: "DEADLINE", size: SECTION_SIZE },
    options,
  );

  return useMemo(() => {
    const items = [
      ...(recruiting.data?.content ?? []).map(toNaruterItem),
      ...(surveys.data?.content ?? []).map(toNaruterItem),
    ];
    return { banners: latestBanners(items), popular: popularPicks(items) };
  }, [recruiting.data, surveys.data]);
}
