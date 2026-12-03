import { toArtistReview, toReviewSummary } from "@/features/artistProfile/api/artistProfileMapper";
import type { ArtistReviewPageDto } from "@/features/artistProfile/api/reviewDto";
import type { ArtistReview, ReviewSummary } from "@/features/artistProfile/types";
import {
  getGetArtistReviewsInfiniteQueryKey,
  useGetArtistReviewsInfinite,
} from "@/shared/api/generated/boarding-review/boarding-review";
import { pageInfiniteOptions } from "@/shared/api/pagination";
import { toServerId } from "@/shared/api/serverId";

// 탭 미리보기 2건, "모두 보기" 를 누르면 다음 페이지를 이어 붙인다
export const REVIEW_PAGE_SIZE = 2;

// projectId 를 주면 그 공동제작의 후기와 요약만 온다 (공동제작 상세 후기 탭)
const reviewParams = (projectId?: number) =>
  projectId === undefined ? { size: REVIEW_PAGE_SIZE } : { projectId, size: REVIEW_PAGE_SIZE };

export const artistReviewsKey = (serverId: number, projectId?: number) =>
  getGetArtistReviewsInfiniteQueryKey(serverId, reviewParams(projectId));

// 생성된 응답 타입이 잘못돼 있어 실제 응답 타입으로 읽는다 (reviewDto.ts 참고)
const asReviewPages = (pages: unknown[]) => pages as (ArtistReviewPageDto | undefined)[];

export default function useArtistReviewsQuery(
  artistId: string,
  enabled = true,
  projectId?: number,
) {
  const serverId = toServerId(artistId);

  return useGetArtistReviewsInfinite<{ summary: ReviewSummary; reviews: ArtistReview[] }>(
    serverId ?? 0,
    reviewParams(projectId),
    {
      query: {
        ...pageInfiniteOptions,
        enabled: enabled && serverId !== undefined,
        select: ({ pages }) => {
          const reviewPages = asReviewPages(pages);

          return {
            summary: toReviewSummary(reviewPages[0]?.summary),
            reviews: reviewPages.flatMap((page) => page?.content ?? []).map(toArtistReview),
          };
        },
      },
    },
  );
}
