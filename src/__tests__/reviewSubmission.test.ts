import { toArtistReview } from "@/features/artistProfile/api/artistProfileMapper";
import {
  isReviewRefreshKey,
  reviewSubmitErrorMessage,
  toReviewFormValues,
  toReviewSubmission,
} from "@/features/review/lib/reviewSubmission";
import { ApiError } from "@/shared/api/apiError";

const values = {
  goods: "만족해요",
  schedule: "조금 늦었어요",
  communication: "친절했어요",
  content: "  받은 굿즈가 사진처럼 예쁘고 마음에 들어요.  ",
  photos: ["file:///a.jpg"],
};

describe("탑승 후기 서버 저장", () => {
  it("평가는 서버 한국어 선택값 그대로, 본문은 trim, 사진은 업로드 url 로 보낸다", () => {
    expect(toReviewSubmission(values, ["https://cdn.example.com/r1.jpg"])).toEqual({
      ratings: { goods: "만족해요", schedule: "조금 늦었어요", communication: "친절했어요" },
      content: "받은 굿즈가 사진처럼 예쁘고 마음에 들어요.",
      imageUrls: ["https://cdn.example.com/r1.jpg"],
    });
  });

  it("사진 url 은 최대 5장만 보낸다", () => {
    const urls = Array.from({ length: 7 }, (_, i) => `https://cdn.example.com/${i}.jpg`);
    expect(toReviewSubmission(values, urls).imageUrls).toHaveLength(5);
  });

  it("서버에 저장된 후기를 폼 값으로 되돌린다", () => {
    expect(
      toReviewFormValues({
        written: true,
        canWrite: false,
        ratings: { goods: "보통이에요", schedule: "잘 지켰어요", communication: "아쉬워요" },
        content: "다음에도 탈게요 정말 좋아요",
        imageUrls: ["https://cdn.example.com/r1.jpg"],
      }),
    ).toEqual({
      goods: "보통이에요",
      schedule: "잘 지켰어요",
      communication: "아쉬워요",
      content: "다음에도 탈게요 정말 좋아요",
      photos: ["https://cdn.example.com/r1.jpg"],
    });
    expect(toReviewFormValues(undefined).photos).toEqual([]);
  });

  it("409 중복·작성 불가와 404 를 나눠 안내한다", () => {
    const error = (status: number, code: string) =>
      new ApiError({ status, code, message: "server" });
    expect(reviewSubmitErrorMessage(error(409, "REVIEW409_03"))).toBe(
      "이 뱃표에는 이미 후기를 남겼어요",
    );
    expect(reviewSubmitErrorMessage(error(409, "REVIEW409_01"))).toBe(
      "지금은 이 뱃표에 후기를 남길 수 없어요",
    );
    expect(reviewSubmitErrorMessage(error(404, "PARTICIPATION404_01"))).toBe(
      "뱃표를 찾을 수 없어요",
    );
    expect(reviewSubmitErrorMessage(error(0, "NETWORK_ERROR"))).toBe(
      "후기를 등록하지 못했어요. 잠시 뒤 다시 시도해 주세요",
    );
  });

  it("저장 뒤 내 후기·뱃표·작가/공동제작 후기 목록만 다시 불러온다", () => {
    expect(isReviewRefreshKey("/api/v1/participations/10017/review")).toBe(true);
    expect(isReviewRefreshKey("/api/v1/participations/10017")).toBe(true);
    expect(isReviewRefreshKey("/api/v1/artists/8/reviews")).toBe(true);
    expect(isReviewRefreshKey("/api/v1/artists/8")).toBe(false);
    expect(isReviewRefreshKey("/api/v1/projects")).toBe(false);
    expect(isReviewRefreshKey(3)).toBe(false);
  });

  it("공개 후기 목록의 imageUrls 를 사진으로 보여준다", () => {
    expect(
      toArtistReview({ reviewId: 10000, imageUrls: ["https://cdn.example.com/a.jpg"] }).photos,
    ).toEqual(["https://cdn.example.com/a.jpg"]);
    expect(toArtistReview({ reviewId: 1 }).photos).toBeUndefined();
  });
});
