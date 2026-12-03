import { useMutation } from "@tanstack/react-query";
import { toProjectId } from "@/features/coproduction/hooks/useCoproductionQuery";
import type { ProjectDetailResponse } from "@/shared/api/generated/model";
import {
  getGetProjectQueryKey,
  getRecordProjectShareMutationKey,
  recordProjectShare,
} from "@/shared/api/generated/project/project";
import { queryClient } from "@/shared/api/queryClient";
import { shareMessage } from "@/shared/lib/share";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 공유마다 새 키 (같은 공유를 다시 보내도 서버가 한 번만 센다)
const idempotencyKey = () =>
  `jgb-share-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

// 공동제작 공유: 실제로 공유했고 로그인했을 때만 공유 횟수를 기록하고 화면 숫자를 바꾼다
export default function useShareProject(id: string) {
  const projectId = toProjectId(id);
  const record = useMutation({
    mutationKey: getRecordProjectShareMutationKey(),
    // 생성된 훅은 요청마다 헤더를 바꿀 수 없어 생성 함수를 직접 부른다
    mutationFn: (key: string) =>
      recordProjectShare(projectId, { headers: { "Idempotency-Key": key } }),
    onSuccess: (result) => {
      if (result.shareCount === undefined) return;
      queryClient.setQueryData<ProjectDetailResponse>(getGetProjectQueryKey(projectId), (old) =>
        old ? { ...old, shareCount: result.shareCount } : old,
      );
    },
  });

  return async (message: string) => {
    const shared = await shareMessage(message);
    // 기록 실패는 공유 자체와 상관없어 조용히 넘긴다
    if (shared && projectId > 0 && useSessionStore.getState().isLoggedIn) {
      record.mutate(idempotencyKey());
    }

    return shared;
  };
}
