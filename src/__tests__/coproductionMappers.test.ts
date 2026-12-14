import { daysLeftUntil, remainingLabel } from "@/features/coproduction/lib/deadline";
import {
  toCoproductionDetail,
  toInquiry,
  toNaruterItem,
} from "@/features/coproduction/lib/mappers";
import { amountProgress } from "@/features/coproduction/lib/status";
import { toArtistBoats } from "@/features/artistProfile/api/artistProfileMapper";
import { toArtistRanking } from "@/features/ranking/lib/mappers";
import { toTicket, toTicketDetail } from "@/features/ticket/lib/toTicket";
import { toSurvey } from "@/features/survey/lib/mappers";
import type {
  RankingResponsesArtists as Artists,
  ProjectPriceTier as PriceTier,
  ProjectDetailResponse,
  ProjectInquiryItem,
  ProjectListItem,
  SurveyDetail,
} from "@/shared/api/generated/model";

// 실제 서버 응답(2026-11-26)에서 필요한 부분만 옮겼다
const NOW = new Date("2026-11-26T00:00:00+09:00");

describe("deadline", () => {
  it("시간대 없는 KST 마감을 남은 날·시간으로 바꾼다", () => {
    // D-day 는 KST 달력 날짜 차이 (11/26 → 11/30 = D-4)
    expect(daysLeftUntil("2026-11-30T23:59:59", NOW)).toBe(4);
    expect(remainingLabel("2026-11-27T14:00:00", NOW)).toBe("1일 14시간");
    expect(remainingLabel("2026-11-25T10:00:00", NOW)).toBe("");
  });

  it("날짜만 오는 마감도 같은 달력 날짜 계산", () => {
    expect(daysLeftUntil("2026-12-02", NOW)).toBe(6);
    expect(daysLeftUntil("2026-11-25", NOW)).toBe(0);
  });
});

describe("공동제작 목록", () => {
  it("결제 진행 중 배는 결제 인원과 결제 마감을 쓴다", () => {
    const item: ProjectListItem = {
      projectId: 9001,
      title: "하늘조각 달빛 손거울",
      artistName: "하늘조각",
      status: "PAYMENT",
      unitPrice: 13000,
      goalAmount: 500000,
      currentQuantity: 3,
      participantCount: 2,
      paidCount: 1,
      paymentDeadline: "2026-12-15T17:06:06.585713",
      type: "PROJECT",
    };
    const result = toNaruterItem(item);

    expect(result.kind).toBe("coproduction");
    if (result.kind !== "coproduction") return;
    expect(result.data).toMatchObject({
      id: "9001",
      status: "paying",
      paidPeople: 1,
      totalPeople: 2,
      goalQuantity: 39,
    });
  });

  it("목표 판정용 모은 금액·목표 금액·달성률을 담는다", () => {
    const result = toNaruterItem({
      projectId: 7,
      status: "RECRUITING",
      unitPrice: 8000,
      achievementRate: 104,
      fundedAmount: 208000,
      goalAmount: 200000,
      currentQuantity: 26,
      type: "PROJECT",
    });

    expect(result.kind === "coproduction" && result.data).toMatchObject({
      fundedAmount: 208000,
      goalAmount: 200000,
      achievementRate: 104,
    });
  });

  it("등록 시각은 시간대 없는 KST 로 읽어 ISO 로 담는다", () => {
    const result = toNaruterItem({
      projectId: 7,
      status: "RECRUITING",
      type: "PROJECT",
      createdAt: "2026-12-03T09:30:00.123456",
    });
    const empty = toNaruterItem({ projectId: 8, status: "RECRUITING", type: "PROJECT" });

    expect(result.kind === "coproduction" && result.data.createdAt).toBe(
      "2026-12-03T00:30:00.123Z",
    );
    expect(empty.kind === "coproduction" && empty.data.createdAt).toBe("");
  });

  it("마감된 배는 사유 없이 모집 마감으로 표시한다", () => {
    const result = toNaruterItem({ projectId: 7, status: "CLOSED", type: "PROJECT" });

    expect(result.kind === "coproduction" && result.data.closed).toBe("ended");
  });

  it("수요조사 항목은 수요조사 카드로 바꾼다", () => {
    const result = toNaruterItem({
      projectId: undefined,
      title: "별해파리 무드등",
      status: "SURVEY",
      unitPrice: 32000,
      type: "SURVEY",
      surveyId: 1,
    });

    expect(result.kind).toBe("survey");
    expect(result.data.id).toBe("1");
  });
});

describe("공동제작 상세", () => {
  const detail: ProjectDetailResponse = {
    projectId: 1,
    title: "구름고래 아크릴 스탠드",
    status: "RECRUITING",
    artist: { artistId: 1, name: "하늘조각" },
    imageUrls: ["https://picsum.photos/seed/a/800/800"],
    unitPrice: 18000,
    priceTiers: [{ fromQuantity: 1, unitPrice: 18000 } as unknown as PriceTier],
    recruitment: {
      goalQuantity: 45,
      currentQuantity: 11,
      participantCount: 6,
      fundedAmount: 198000,
      goalAmount: 800000,
      achievementRate: 25,
    },
    schedule: {
      fundingStartDate: "2026-11-16",
      fundingEndDate: "2026-11-30",
      expectedShippingDate: "2027-01-21",
    },
    shipping: {
      shippableToMyCountry: true,
      countries: [
        { countryCode: "JP", participantCount: 3, quantity: 6, feePerUnit: 3500 },
        { countryCode: "US", participantCount: 1, quantity: 2, feePerUnit: 5500 },
      ],
    },
    goodsInfo: { size: "8 x 12 cm", material: "아크릴 3T" },
    maxQuantityPerPerson: 5,
    likeCount: 6,
    liked: false,
    myParticipation: { type: "BOARDING", boardingNumber: 4, quantity: 2, status: "BOARDING" },
  };

  it("화면 타입으로 바꾸고 단가 구간이 하나면 막대를 숨긴다", () => {
    const item = toCoproductionDetail(detail);

    expect(item).toMatchObject({
      id: "1",
      status: "recruiting",
      artistId: "1",
      tiers: [],
      arrivalCountries: ["JP", "US"],
      fundingPeriod: "2026.11.16 ~ 11.30",
      shipStartDate: "2027년 1월 21일",
      shipLabel: "1월 발송 예정",
      boardingNumber: 4,
      myQuantity: 2,
      myPaid: false,
      fundedAmount: 198000,
      goalAmount: 800000,
      achievementRate: 25,
    });
    expect(item.goodsInfo).toHaveLength(2);
    expect(item.shippingDescription).toContain("목표 금액 ₩800,000이 모이면 출항해요");
    expect(amountProgress(item)).toMatchObject({ funded: 198000, goal: 800000, rate: 25 });
  });

  it("서버 금액이 없으면 단가×수량으로 달성률을 채운다", () => {
    const item = toCoproductionDetail({
      ...detail,
      recruitment: { goalQuantity: 45, currentQuantity: 11, participantCount: 6 },
    });

    expect(amountProgress(item)).toEqual({
      funded: 198000,
      goal: 810000,
      rate: 24,
      left: 612000,
    });
  });

  it("서버 공유 횟수를 담고, 없으면 숫자를 숨긴다", () => {
    expect(toCoproductionDetail({ ...detail, shareCount: 12 }).shareCount).toBe(12);
    expect(toCoproductionDetail(detail).shareCount).toBeUndefined();
  });

  it("내려간 배는 removed 로 본다", () => {
    expect(toCoproductionDetail({ ...detail, status: "TAKEN_DOWN" }).closed).toBe("removed");
  });

  it("실패 사유를 명세 값으로 나누고 실패 수치를 쓴다", () => {
    const unpaid = toCoproductionDetail({
      ...detail,
      status: "CLOSED",
      recruitment: undefined,
      failure: {
        reason: "PAYMENT_INCOMPLETE",
        paidCount: 3,
        participantCount: 5,
        myRefundAmount: 24000,
      },
    });
    const underTarget = toCoproductionDetail({
      ...detail,
      status: "CLOSED",
      failure: { reason: "GOAL_NOT_REACHED", currentQuantity: 4, goalQuantity: 30 },
    });

    expect(unpaid).toMatchObject({
      closed: "unpaid",
      paidPeople: 3,
      totalPeople: 5,
      myRefundAmount: 24000,
    });
    expect(underTarget.closed).toBe("underTarget");
  });

  it("단가 구간은 fromQuantity 기준으로 나눈다", () => {
    const item = toCoproductionDetail({
      ...detail,
      priceTiers: [
        { fromQuantity: 80, unitPrice: 9800 },
        { fromQuantity: 1, unitPrice: 10500 },
      ] as unknown as PriceTier[],
    });

    expect(item.tiers).toEqual([
      { label: "79개까지", price: 10500, minQuantity: 0 },
      { label: "80개부터", price: 9800, minQuantity: 80 },
    ]);
  });

  it("작가 답변은 답변의 작가명과 답변 시각을 쓴다", () => {
    const inquiry = toInquiry(
      {
        inquiryId: 1,
        status: "ANSWERED",
        content: "배송은 언제 시작하나요?",
        createdAt: "2026-11-18T14:27:44",
        answer: {
          artistName: "하늘조각",
          content: "6주 뒤 발송해요",
          answeredAt: "2026-11-19T14:27:44",
        } as unknown as ProjectInquiryItem["answer"],
      },
      "다른이름",
    );

    expect(inquiry.answer).toEqual({
      author: "하늘조각 작가",
      createdAt: "11월 19일",
      text: "6주 뒤 발송해요",
    });
  });

  it("비밀 문의는 본문이 없을 때만 가린다", () => {
    expect(toInquiry({ inquiryId: 2, secret: true, content: undefined }, "하늘조각").secret).toBe(
      true,
    );
    expect(toInquiry({ inquiryId: 3, secret: true, content: "내 문의" }, "하늘조각").secret).toBe(
      false,
    );
  });
});

describe("수요조사 상세", () => {
  it("서버 합계를 그대로 쓰고 내 응답 수량을 담는다", () => {
    const detail: SurveyDetail = {
      surveyId: 1,
      status: "OPEN",
      closed: false,
      title: "별해파리 무드등",
      artist: { artistId: 1, name: "하늘조각" },
      deadline: "2026-12-02",
      respondentCount: 6,
      requestedQuantity: 10,
      priceTiers: [
        { minQuantity: 50, unitPrice: 28000 },
        { minQuantity: 1, unitPrice: 32000 },
      ],
      countryResponses: [{ countryCode: "JP", quantity: 4, isMyCountry: true }],
      spec: { maxQuantityPerPerson: 3, shipCountryCodes: [] },
      myResponse: { quantity: 2, countryCode: "JP" },
    };
    const survey = toSurvey(detail);

    expect(survey).toMatchObject({
      id: "1",
      status: "open",
      baseRespondentCount: 6,
      baseQuantity: 10,
      myQuantity: 2,
      maxPerPerson: 3,
      myCountryLabel: "일본 · 현재 내 위치",
    });
    expect(survey.tiers.map((tier) => tier.minQuantity)).toEqual([1, 50]);
  });
});

describe("작가 랭킹", () => {
  it("변동·지표 문구를 만든다", () => {
    const data: Artists = {
      criteria: "BOARDING",
      requestedCountryCode: "JP",
      appliedCountryCode: "ALL",
      fallbackToAll: true,
      periodStart: "2026-11-16",
      periodEnd: "2026-11-22",
      rankings: [
        {
          rank: 1,
          changeType: "UP",
          changeValue: 2,
          artist: { artistId: 4, name: "픽셀냥" },
          metricValue: 35,
        },
      ],
    };
    const ranking = toArtistRanking(data, "mostBoarded");

    expect(ranking.fallbackToAll).toBe(true);
    expect(ranking.periodLabel).toBe("11.16 ~ 11.22 · 매주 월요일 갱신");
    expect(ranking.entries[0]).toMatchObject({
      change: { type: "up", amount: 2 },
      metricLabel: "탑승 35개",
      artist: { id: "4" },
    });
  });
});

describe("표시 통화 가격 (displayPrice)", () => {
  it("목록 카드는 서버가 환산한 표시 통화 가격을 쓴다", () => {
    const result = toNaruterItem({
      projectId: 9002,
      status: "RECRUITING",
      unitPrice: 11000,
      displayPrice: { currency: "USD", amount: 7.5 },
      type: "PROJECT",
    });
    if (result.kind !== "coproduction") throw new Error("공동제작이어야 해요");
    expect(result.data.price).toBe(11000);
    expect(result.data.priceText).toBe("$7.50");
  });

  it("환산값이 없으면 원화로 둔다 (priceText 없음)", () => {
    const result = toNaruterItem({ projectId: 9003, unitPrice: 11000, type: "PROJECT" });
    if (result.kind !== "coproduction") throw new Error("공동제작이어야 해요");
    expect(result.data.priceText).toBeUndefined();
  });

  it("수요조사 단가 구간도 같은 수량 구간의 환산값을 붙인다", () => {
    const survey = toSurvey({
      surveyId: 1,
      priceTiers: [
        { minQuantity: 1, unitPrice: 7000 },
        { minQuantity: 30, unitPrice: 6000 },
      ],
      displayPriceTiers: [
        { minQuantity: 1, unitPrice: { currency: "JPY", amount: 780 } },
        { minQuantity: 30, unitPrice: { currency: "JPY", amount: 670 } },
      ],
    } as SurveyDetail);
    expect(survey.tiers.map((tier) => tier.priceText)).toEqual(["¥780", "¥670"]);
  });
});

describe("표시 통화 금액 (모은 금액 · 목표 · 배송비 · 뱃표 · 작가 프로필)", () => {
  it("목록 카드의 모은 금액 · 목표 금액을 서버 환산값으로 쓴다", () => {
    const result = toNaruterItem({
      projectId: 9004,
      status: "RECRUITING",
      unitPrice: 11000,
      fundedAmount: 330000,
      goalAmount: 1100000,
      displayFundedAmount: { currency: "USD", amount: 225 },
      displayGoalAmount: { currency: "USD", amount: 750 },
      type: "PROJECT",
    });
    if (result.kind !== "coproduction") throw new Error("공동제작이어야 해요");
    expect(result.data.fundedAmount).toBe(330000);
    expect(result.data.fundedText).toBe("$225.00");
    expect(result.data.goalText).toBe("$750.00");
  });

  it("상세는 모은 · 목표 · 남은 금액과 나라별 개당 배송비 · 내 몫을 환산값으로 쓴다", () => {
    const detail = toCoproductionDetail({
      projectId: 9005,
      status: "RECRUITING",
      unitPrice: 11000,
      recruitment: {
        fundedAmount: 330000,
        goalAmount: 1100000,
        displayFundedAmount: { currency: "JPY", amount: 36000 },
        displayGoalAmount: { currency: "JPY", amount: 120000 },
      },
      myParticipation: { type: "BOARDING", quantity: 2 },
      shipping: {
        countries: [
          {
            countryCode: "JP",
            feePerUnit: 3000,
            isMyCountry: true,
            displayFeePerUnit: { currency: "JPY", amount: 330 },
          },
          { countryCode: "US", feePerUnit: 2500, isMyCountry: false },
        ],
      },
    } as ProjectDetailResponse);
    expect(detail.fundedText).toBe("¥36,000");
    expect(detail.goalText).toBe("¥120,000");
    expect(detail.leftText).toBe("¥84,000");
    expect(detail.shippingCountries[0].perUnitFeeText).toBe("¥330");
    expect(detail.shippingCountries[0].myShareText).toBe("¥660");
    // 환산값이 없는 나라는 원화로 둔다
    expect(detail.shippingCountries[1].perUnitFeeText).toBeUndefined();
    expect(detail.shippingSummary).toContain("¥330");
    expect(detail.shippingDescription).toContain("¥120,000");
    expect(detail.shippingDescription).not.toContain("원");
  });

  it("환산값이 없으면 금액 문구를 비워 원화로 보여 준다", () => {
    const detail = toCoproductionDetail({
      projectId: 9006,
      recruitment: { fundedAmount: 1000, goalAmount: 2000 },
    } as ProjectDetailResponse);
    expect(detail.fundedText).toBeUndefined();
    expect(detail.goalText).toBeUndefined();
    expect(detail.leftText).toBeUndefined();
  });

  it("뱃표 목록 · 상세의 결제 · 환불 금액을 환산값으로 쓴다", () => {
    const listed = toTicket({
      participationId: 1,
      status: "PAYMENT_PENDING",
      paymentAmount: 30550,
      refundAmount: 0,
      displayPaymentAmount: { currency: "PHP", amount: 1215.5 },
    });
    expect(listed?.paymentAmount).toBe(30550);
    expect(listed?.paymentAmountText).toBe("₱1,215.50");
    expect(listed?.refundAmountText).toBeUndefined();

    const detail = toTicketDetail({
      participationId: 2,
      status: "RECRUIT_FAILED",
      amounts: { itemAmount: 22000, totalAmount: 30550 },
      displayAmounts: {
        itemAmount: { currency: "USD", amount: 15 },
        totalAmount: { currency: "USD", amount: 20.83 },
      },
      closure: { refundAmount: 30550, displayRefundAmount: { currency: "USD", amount: 20.83 } },
    });
    expect(detail?.amounts?.texts?.goods).toBe("$15.00");
    expect(detail?.amounts?.texts?.tax).toBeUndefined();
    expect(detail?.paymentAmountText).toBe("$20.83");
    expect(detail?.refundAmountText).toBe("$20.83");
  });

  it("작가 프로필 배 카드 · 수요조사 구간도 환산값을 쓴다", () => {
    const { ships, surveys } = toArtistBoats(
      [
        {
          type: "PROJECT",
          projectId: 11,
          status: "RECRUITING",
          unitPrice: 11000,
          goalAmount: 1100000,
          fundedAmount: 330000,
          displayUnitPrice: { currency: "USD", amount: 7.5 },
          displayGoalAmount: { currency: "USD", amount: 750 },
          displayFundedAmount: { currency: "USD", amount: 225 },
        },
        {
          type: "SURVEY",
          surveyId: 12,
          priceTiers: [{ minQuantity: 1, unitPrice: 7000 }],
          displayPriceTiers: [{ minQuantity: 1, unitPrice: { currency: "USD", amount: 4.8 } }],
        },
      ],
      "3",
      "조각",
    );
    expect(ships[0].priceText).toBe("$7.50");
    expect(ships[0].goalText).toBe("$750.00");
    expect(ships[0].fundedText).toBe("$225.00");
    expect(surveys[0].tiers[0].priceText).toBe("$4.80");
  });
});
