import { toArtistReview } from "@/features/artistProfile/api/artistProfileMapper";
import { reminderRecipientCount } from "@/features/artistHome/lib/reminderResult";
import { toOpenItem } from "@/features/news/api/newsMapper";
import { toManagedShip } from "@/features/shipManage/lib/shipState";
import { toTicketDetail, withRefundDisplay } from "@/features/ticket/lib/toTicket";
import type { StudioProjectDetail } from "@/shared/api/generated/model";

// 훅 파일이 API 클라이언트(MMKV 저장소)를 불러오므로 저장소만 메모리로 바꾼다
jest.mock("@/shared/lib/storage", () => ({
  zustandStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
  tokenStorage: {
    getAccessToken: () => undefined,
    getRefreshToken: () => undefined,
    setTokens: () => undefined,
    clear: () => undefined,
  },
}));

describe("백엔드 새 필드 연결 (#156)", () => {
  it("후기 mine 으로 내 후기 배지를 켠다", () => {
    expect(toArtistReview({ reviewId: 1, mine: true }).mine).toBe(true);
    expect(toArtistReview({ reviewId: 2 }).mine).toBe(false);
  });

  it("뱃표 상세 목표 · 모인 금액은 표시 통화 문구, 없으면 비운다", () => {
    const base = { participationId: 27, status: "PAYMENT_PENDING" as const };
    const ticket = toTicketDetail({
      ...base,
      project: {
        projectId: 7,
        status: "PAYMENT",
        goalAmount: 300000,
        fundedAmount: 150000,
        displayGoalAmount: { currency: "USD", amount: 220 },
        displayFundedAmount: { currency: "USD", amount: 110 },
      },
    });
    expect(ticket?.item.goalAmountText).toBe("$220.00");
    expect(ticket?.item.fundedAmountText).toBe("$110.00");

    const won = toTicketDetail({ ...base, project: { projectId: 7, goalAmount: 300000 } });
    expect(won?.item.goalAmountText).toBeUndefined();
    expect(won?.item.goalAmount).toBe(300000);
  });

  it("결제 조회의 환불 표시 금액을 뱃표 환불 문구로 먼저 쓴다", () => {
    const ticket = toTicketDetail({
      participationId: 27,
      status: "CANCELLED",
      closure: { refundAmount: 41500, displayRefundAmount: { currency: "KRW", amount: 41500 } },
    });
    if (!ticket) throw new Error("ticket");

    expect(
      withRefundDisplay(ticket, {
        amount: 41500,
        displayAmount: { currency: "JPY", amount: 4400 },
      }).refundAmountText,
    ).toBe("¥4,400");
    // 표시 금액이 없으면 상세 closure 값 그대로
    expect(withRefundDisplay(ticket, { amount: 41500 }).refundAmountText).toBe("₩41,500");
    expect(withRefundDisplay(ticket, undefined)).toBe(ticket);
  });

  it("결제 알림 결과는 recipientCount 를 먼저 본다", () => {
    expect(reminderRecipientCount({ recipientCount: 0, notifiedCount: 3 })).toBe(0);
    expect(reminderRecipientCount({ recipientCount: 4, sentCount: 1 })).toBe(4);
    expect(reminderRecipientCount({ notifiedCount: 2 })).toBe(2);
  });

  it("배 관리 상세는 서버 canRemind 를 그대로 받는다", () => {
    const detail = { projectId: 7, status: "PAYMENT" } as StudioProjectDetail;
    expect(toManagedShip({ ...detail, canRemind: false }).canRemind).toBe(false);
    expect(toManagedShip({ ...detail, canRemind: true }).canRemind).toBe(true);
    expect(toManagedShip(detail).canRemind).toBeUndefined();
  });

  it("소식 열린 항목은 서버 artistId 를 가진다", () => {
    expect(toOpenItem({ type: "SURVEY", surveyId: 1, artistId: 8 }).artistId).toBe("8");
    expect(toOpenItem({ type: "PROJECT", projectId: 7 }).artistId).toBe("");
  });
});
