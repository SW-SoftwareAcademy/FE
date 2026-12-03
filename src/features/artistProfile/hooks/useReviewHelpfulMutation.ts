import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ArtistReviewPageDto } from "@/features/artistProfile/api/reviewDto";
import { artistReviewsKey } from "@/features/artistProfile/hooks/useArtistReviewsQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import {
  getGetArtistReviewsInfiniteQueryKey,
  markReviewHelpful,
  unmarkReviewHelpful,
} from "@/shared/api/generated/boarding-review/boarding-review";
import { toServerId } from "@/shared/api/serverId";
import { useToastStore } from "@/shared/stores/toastStore";

type ReviewPages = InfiniteData<ArtistReviewPageDto>;

interface HelpfulVariables {
  reviewId: number;
  helpful: boolean;
}

// 후기 도움돼요 (누르면 바로 반영, 실패하면 되돌린다)
// projectId 를 주면 공동제작 상세 후기 목록을 고친다
export default function useReviewHelpfulMutation(artistId: string, projectId?: number) {
  const queryClient = useQueryClient();
  const serverId = toServerId(artistId) ?? 0;
  const queryKey = artistReviewsKey(serverId, projectId);

  return useMutation({
    mutationFn: ({ reviewId, helpful }: HelpfulVariables) =>
      helpful ? markReviewHelpful(reviewId) : unmarkReviewHelpful(reviewId),
    onMutate: async ({ reviewId, helpful }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ReviewPages>(queryKey);

      queryClient.setQueryData<ReviewPages>(queryKey, (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((page) => ({
                ...page,
                content: page.content?.map((review) =>
                  review.reviewId === reviewId && review.helpful !== helpful
                    ? {
                        ...review,
                        helpful,
                        helpfulCount: Math.max(0, (review.helpfulCount ?? 0) + (helpful ? 1 : -1)),
                      }
                    : review,
                ),
              })),
            }
          : data,
      );

      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      useToastStore
        .getState()
        .show(getApiErrorMessage(error, "도움돼요를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요"));
    },
    // 작가 페이지 · 공동제작 상세 후기 목록을 함께 새로 받는다
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: getGetArtistReviewsInfiniteQueryKey(serverId).slice(0, 2),
      }),
  });
}
