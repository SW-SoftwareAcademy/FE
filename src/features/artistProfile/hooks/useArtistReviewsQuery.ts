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

export const artistReviewsKey = (serverId: number) =>
  getGetArtistReviewsInfiniteQueryKey(serverId, { size: REVIEW_PAGE_SIZE });

// 생성된 응답 타입이 잘못돼 있어 실제 응답 타입으로 읽는다 (reviewDto.ts 참고)
const asReviewPages = (pages: unknown[]) => pages as (ArtistReviewPageDto | undefined)[];

export default function useArtistReviewsQuery(artistId: string, enabled = true) {
  const serverId = toServerId(artistId);

  return useGetArtistReviewsInfinite<{ summary: ReviewSummary; reviews: ArtistReview[] }>(
    serverId ?? 0,
    { size: REVIEW_PAGE_SIZE },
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
