import { REVIEW_PHOTO_MAX } from "@/features/review/constants";
import type { ReviewFormValues } from "@/features/review/schema";
import { isApiError } from "@/shared/api/apiError";
import type {
  ReviewSubmissionCreate,
  ReviewSubmissionRatings,
  ReviewSubmissionState,
} from "@/shared/api/generated/model";

// 같은 뱃표에 다른 내용으로 두 번째 후기를 보내면 오는 코드
export const REVIEW_DUPLICATE_CODE = "REVIEW409_03";

// 폼 값 → 저장 요청 본문. 평가 값은 화면 번역과 상관없이 서버 한국어 선택값 그대로 보낸다
export const toReviewSubmission = (
  values: ReviewFormValues,
  imageUrls: string[],
): ReviewSubmissionCreate => ({
  ratings: {
    goods: values.goods,
    schedule: values.schedule,
    communication: values.communication,
  } as ReviewSubmissionRatings,
  content: values.content.trim(),
  imageUrls: imageUrls.slice(0, REVIEW_PHOTO_MAX),
});

// 서버에 저장된 후기 → 폼 값 (작성 완료 후기를 그대로 보여줄 때)
export const toReviewFormValues = (state?: ReviewSubmissionState): ReviewFormValues => ({
  goods: state?.ratings?.goods ?? "",
  schedule: state?.ratings?.schedule ?? "",
  communication: state?.ratings?.communication ?? "",
  content: state?.content ?? "",
  photos: state?.imageUrls ?? [],
});

// 후기 저장 실패 안내 (409 중복·작성 불가, 404 남의 뱃표) · 토스트 Text 가 번역한다
export const reviewSubmitErrorMessage = (error: unknown) => {
  if (isApiError(error)) {
    if (error.code === REVIEW_DUPLICATE_CODE) return "이 뱃표에는 이미 후기를 남겼어요";
    if (error.status === 409) return "지금은 이 뱃표에 후기를 남길 수 없어요";
    if (error.status === 404) return "뱃표를 찾을 수 없어요";
    if (!error.isNetworkError && error.message) return error.message;
  }
  return "후기를 등록하지 못했어요. 잠시 뒤 다시 시도해 주세요";
};

// 후기 저장 성공 뒤 내 후기 상태·뱃표 상세(/participations/…)와 작가·공동제작 후기 목록(/artists/{id}/reviews)을 다시 불러온다
export const isReviewRefreshKey = (part: unknown) =>
  typeof part === "string" &&
  (part.startsWith("/api/v1/participations") ||
    (part.startsWith("/api/v1/artists/") && part.endsWith("/reviews")));
