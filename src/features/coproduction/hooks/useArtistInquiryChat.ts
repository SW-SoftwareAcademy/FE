// 작가 1:1 문의 대화 (팬). 고객센터 1:1 문의 대화와 같은 방식: 내 문의 목록 → 상세(답변)를 함께 불러 대화로
import { useMutation, useQueries } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { buildChatEntries } from "@/features/support/lib/inquiryChat";
import type {
  ProjectInquiryRequestsCreate,
  ProjectInquiryResponsesDetail,
} from "@/shared/api/generated/model";
import {
  createProjectInquiry,
  getCreateProjectInquiryMutationKey,
  getGetMyProjectInquiryQueryOptions,
  useGetMyProjectInquiriesInfinite,
} from "@/shared/api/generated/project-inquiry/project-inquiry";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { invalidateApi } from "@/shared/api/queryClient";
import { tr } from "@/shared/i18n";

// 내 문의 목록은 모든 공동제작이 섞여 있어 이 공동제작 것만 앱에서 고른다.
// 한 번에 50개씩, 최대 5페이지(250개)까지 이어서 불러온다
const PAGE_SIZE = 50;
const MAX_PAGES = 5;
const MY_INQUIRY_PATH = "/api/v1/projects/inquiries/me";

// 같은 문의를 두 번 보내도 한 번만 처리되게 (서버 Idempotency-Key)
const idempotencyKey = () =>
  `jgb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export default function useArtistInquiryChat(
  projectId: number,
  artistName: string,
  enabled: boolean,
) {
  const list = useGetMyProjectInquiriesInfinite(
    { size: PAGE_SIZE },
    { query: { ...pageInfiniteOptions, enabled } },
  );
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = list;
  const pageCount = list.data?.pages.length ?? 0;

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && pageCount < MAX_PAGES) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, pageCount, fetchNextPage]);

  const ids = flattenPages(list.data?.pages)
    .filter((item) => item.project?.projectId === projectId)
    .map((item) => item.inquiryId)
    .filter((id): id is number => id !== undefined);

  const details = useQueries({
    queries: ids.map((id) => getGetMyProjectInquiryQueryOptions(id)),
  });
  const entries = buildChatEntries(
    details.map((query) => query.data).filter((data) => data !== undefined),
    {
      label: () => "",
      answerName: (detail: ProjectInquiryResponsesDetail) =>
        detail.answer?.answeredBy?.trim() ||
        (artistName ? tr("{{name}} 작가", { name: artistName }) : tr("작가")),
    },
  );

  return {
    entries,
    loading: enabled && (list.isPending || details.some((query) => query.isPending)),
    error: list.error ?? details.find((query) => query.error)?.error ?? null,
    refetch: () => {
      void list.refetch();
      details.forEach((query) => void query.refetch());
    },
  };
}

export const useSendArtistInquiry = (projectId: number) => {
  // 실패한 문의를 그대로 다시 보내면 같은 키를 써서 중복 등록을 막는다
  const pending = useRef<{ payload: string; key: string } | null>(null);
  // 생성된 훅은 요청마다 헤더를 바꿀 수 없어 생성 함수를 직접 부른다
  const create = useMutation({
    mutationKey: getCreateProjectInquiryMutationKey(),
    mutationFn: ({ data, key }: { data: ProjectInquiryRequestsCreate; key: string }) =>
      createProjectInquiry(projectId, data, { headers: { "Idempotency-Key": key } }),
    onSuccess: () => {
      pending.current = null;
      return invalidateApi(`/api/v1/projects/${projectId}/inquiries`, MY_INQUIRY_PATH);
    },
  });

  return {
    sending: create.isPending,
    send: (content: string, secret: boolean) => {
      const data = { content: content.trim(), secret };
      const payload = JSON.stringify(data);
      if (pending.current?.payload !== payload) {
        pending.current = { payload, key: idempotencyKey() };
      }
      return create.mutateAsync({ data, key: pending.current.key });
    },
  };
};
