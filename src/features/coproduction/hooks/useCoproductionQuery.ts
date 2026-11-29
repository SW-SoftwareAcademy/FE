import { toCoproductionDetail } from "@/features/coproduction/lib/mappers";
import { useGetProject } from "@/shared/api/generated/project/project";
import { STALE_TIME } from "@/shared/api/queryClient";

export const toProjectId = (id: string) => {
  const projectId = Number(id);
  return Number.isInteger(projectId) && projectId > 0 ? projectId : 0;
};

export default function useCoproductionQuery(id: string) {
  const projectId = toProjectId(id);

  return useGetProject(projectId, undefined, {
    query: {
      enabled: projectId > 0,
      staleTime: STALE_TIME.short,
      select: toCoproductionDetail,
    },
  });
}
