import { useMutation } from "@tanstack/react-query";
import { toProjectId } from "@/features/coproduction/hooks/useCoproductionQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import type { ProjectDetailResponse } from "@/shared/api/generated/model";
import {
  getGetProjectQueryKey,
  likeProject,
  unlikeProject,
} from "@/shared/api/generated/project/project";
import { queryClient } from "@/shared/api/queryClient";
import { useToastStore } from "@/shared/stores/toastStore";

// 좋아요는 누르자마자 화면에 반영하고 실패하면 되돌린다
export default function useLikeProject(id: string) {
  const projectId = toProjectId(id);
  const queryKey = getGetProjectQueryKey(projectId);

  return useMutation({
    mutationFn: (liked: boolean) => (liked ? likeProject(projectId) : unlikeProject(projectId)),
    onMutate: async (liked) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ProjectDetailResponse>(queryKey);
      if (previous) {
        const diff = Number(liked) - Number(previous.liked ?? false);
        queryClient.setQueryData<ProjectDetailResponse>(queryKey, {
          ...previous,
          liked,
          likeCount: Math.max(0, (previous.likeCount ?? 0) + diff),
        });
      }

      return { previous };
    },
    onError: (error, _liked, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      useToastStore.getState().show(getApiErrorMessage(error, "좋아요를 반영하지 못했어요"));
    },
    onSuccess: (result) => {
      queryClient.setQueryData<ProjectDetailResponse>(queryKey, (old) =>
        old ? { ...old, liked: result.liked, likeCount: result.likeCount } : old,
      );
    },
  });
}
