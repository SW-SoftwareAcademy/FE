import { toArtist, toArtistListParams } from "@/features/artist/api/artistMapper";
import {
  toArtistBoats,
  toArtistReview,
  toReviewSummary,
} from "@/features/artistProfile/api/artistProfileMapper";
import { toOpenItem } from "@/features/news/api/newsMapper";
import { daysUntil, formatDotDate, formatMonthDay } from "@/shared/lib/deadline";

describe("작가 목록 변환", () => {
  it("필터·정렬을 서버 코드로 쉼표로 묶는다", () => {
    expect(
      toArtistListParams({
        keyword: "  냥 ",
        filter: {
          genres: ["tradition", "kpop"],
          activities: ["departingSoon"],
          goodsTypes: ["acrylicStand", "etc"],
        },
        sort: "activeShips",
      }),
    ).toEqual({
      keyword: "냥",
      genres: "KOREAN_TRADITIONAL,KPOP",
      activityStatuses: "DEPARTING_SOON",
      goodsTypes: "ACRYLIC_STAND,OTHER",
      sort: "ACTIVE_PROJECTS",
    });
  });

  it("빈 필터는 파라미터를 보내지 않는다", () => {
    const params = toArtistListParams({
      filter: { genres: [], activities: [], goodsTypes: [] },
      sort: "recommended",
    });

    expect(params.genres).toBeUndefined();
    expect(params.keyword).toBeUndefined();
  });

  it("목록 항목을 화면 작가로 바꾼다", () => {
    const artist = toArtist({
      artistId: 4,
      name: "픽셀냥",
      followerCount: 4,
      activeProjectCount: 2,
      previewImageUrls: ["https://example.com/a.png"],
      following: true,
    });

    expect(artist.id).toBe("4");
    expect(artist.activeShipCount).toBe(2);
    expect(artist.works).toEqual(["https://example.com/a.png"]);
    expect(artist.following).toBe(true);
  });
});

describe("마감 날짜 계산 (KST)", () => {
  const now = new Date("2026-11-26T15:30:00Z"); // KST 11월 27일 00:30

  it("KST 달력 기준으로 남은 날을 센다", () => {
    expect(daysUntil("2026-11-27", now)).toBe(0);
    expect(daysUntil("2026-11-30", now)).toBe(3);
    expect(daysUntil("2026-11-26", now)).toBe(-1);
  });

  it("시간대 없는 서버 시각을 KST 날짜로 읽는다", () => {
    expect(formatDotDate("2026-11-24T21:06:07")).toBe("2026.11.24");
    expect(formatMonthDay("2026-03-05")).toBe("3월 5일");
  });
});

describe("작가 프로필 변환", () => {
  it("나룻배를 수요조사·배로 나누고 실패한 배는 뺀다", () => {
    const { ships, surveys } = toArtistBoats(
      [
        { type: "SURVEY", surveyId: 2, title: "쿠션", respondentCount: 3, requestedQuantity: 9 },
        { type: "PROJECT", projectId: 9, status: "PRODUCTION", shipCountryCodes: ["PH", "US"] },
        { type: "PROJECT", projectId: 4, status: "PAYMENT", deadline: "2026-11-25" },
        { type: "PROJECT", projectId: 5, status: "FAILED" },
        { type: "PROJECT", projectId: 6, status: "SHIPPED" },
      ],
      "4",
      "픽셀냥",
    );

    expect(surveys.map((survey) => survey.id)).toEqual(["2"]);
    expect(surveys[0].tiers).toHaveLength(1);
    expect(ships.map((ship) => [ship.id, ship.status])).toEqual([
      ["9", "producing"],
      ["4", "paying"],
      ["6", "shipped"],
    ]);
    expect(ships[0].countryLabel).toBe("필리핀·미국");
    expect(ships[0].shipCount).toBe(2);
  });

  it("후기 요약은 대표 값이 있는 항목만 보여 준다", () => {
    const summary = toReviewSummary({
      totalCount: 3,
      goods: { topLabel: "만족해요", topRatio: 67 },
      schedule: { topLabel: null, topRatio: 0 },
    });

    expect(summary.totalCount).toBe(3);
    expect(summary.scores).toEqual([
      { key: "goods", label: "굿즈", value: "만족해요", percent: 67 },
    ]);
  });

  it("후기 항목을 화면 후기로 바꾼다", () => {
    const review = toArtistReview({
      reviewId: 9001,
      reviewer: { nickname: "yuki", participationCount: 9, reviewCount: 1 },
      ratings: { goods: "만족해요", communication: "친절했어요" },
      project: { title: "스티커 세트" },
      createdAt: "2026-11-24T21:06:07",
      helpfulCount: 1,
      helpful: true,
    });

    expect(review.id).toBe("9001");
    expect(review.boardedCount).toBe(9);
    expect(review.scores).toEqual([
      { label: "굿즈", value: "만족해요" },
      { label: "소통", value: "친절했어요" },
    ]);
    expect(review.createdAt).toBe("2026.11.24");
    expect(review.helpful).toBe(true);
  });
});

describe("소식 열린 항목 변환", () => {
  it("응답한 수요조사와 탑승 중인 공동제작을 표시한다", () => {
    const survey = toOpenItem({ type: "SURVEY", surveyId: 1, myResponseQuantity: 2 });
    const project = toOpenItem({
      type: "PROJECT",
      projectId: 7,
      myParticipation: { boardingNumber: 19 },
    });

    expect(survey).toMatchObject({ id: "1", kind: "survey", responded: true });
    expect(project).toMatchObject({ id: "7", kind: "recruiting", boardingNumber: 19 });
  });
});
