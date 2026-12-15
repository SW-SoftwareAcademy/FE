import type { PageInfo, TranslationBlock } from "@/shared/api/generated/model";

// 서버 명세의 ReviewPage 는 summary·content 가 다른 API 의 Summary·Item 스키마와 이름이 겹쳐 잘못 생성된다
// 실제 응답(GET /api/v1/artists/{artistId}/reviews, 2026-11-26 확인) 기준으로 따로 적는다 (백엔드 명세 수정 요청)
export interface ReviewRatingSummaryDto {
  topLabel?: string | null;
  topRatio?: number;
  distribution?: { label?: string; ratio?: number }[];
}

export interface ArtistReviewSummaryDto {
  totalCount?: number;
  goods?: ReviewRatingSummaryDto;
  schedule?: ReviewRatingSummaryDto;
  communication?: ReviewRatingSummaryDto;
}

export interface ArtistReviewDto {
  reviewId?: number;
  reviewer?: {
    nickname?: string;
    profileImageUrl?: string | null;
    participationCount?: number;
    reviewCount?: number;
  };
  ratings?: { goods?: string; schedule?: string; communication?: string };
  content?: string;
  project?: {
    projectId?: number;
    title?: string;
    thumbnailUrl?: string;
    artistName?: string;
    translation?: TranslationBlock;
  };
  createdAt?: string;
  helpfulCount?: number;
  helpful?: boolean;
  // 후기 사진 (서버 REVIEW_IMAGE 주소)
  imageUrls?: string[];
  // 로그인한 본인이 쓴 후기인지 (비로그인은 false)
  mine?: boolean;
  // 작성 글 번역 (content)
  translation?: TranslationBlock;
}

export interface ArtistReviewPageDto {
  summary?: ArtistReviewSummaryDto;
  content?: ArtistReviewDto[];
  pageInfo?: PageInfo;
}
