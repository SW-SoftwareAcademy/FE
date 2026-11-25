import { toProjectId } from "@/features/coproduction/hooks/useCoproductionQuery";
import { toInquiry } from "@/features/coproduction/lib/mappers";
import { useGetProjectInquiriesInfinite } from "@/shared/api/generated/project/project";
import { flattenPages, pageInfiniteOptions, totalCountOf } from "@/shared/api/pagination";
import { STALE_TIME } from "@/shared/api/queryClient";

export default function useInquiriesQuery(id: string, artistName: string) {
  const projectId = toProjectId(id);

  return useGetProjectInquiriesInfinite(
    projectId,
    {},
    {
      query: {
        ...pageInfiniteOptions,
        enabled: projectId > 0,
        staleTime: STALE_TIME.default,
        select: (data) => ({
          inquiries: flattenPages(data.pages).map((item) => toInquiry(item, artistName)),
          totalCount: totalCountOf(data.pages),
        }),
      },
    },
  );
}
