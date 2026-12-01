import { pushHref, toAppNotification } from "@/features/notification/lib/toAppNotification";

describe("푸시 알림 누르면 이동", () => {
  it("대상 화면으로 간다 (targetType · targetId)", () => {
    expect(
      pushHref({ type: "REFUND_NOTICE", targetType: "PARTICIPATION", targetId: "42" }),
    ).toEqual({ pathname: "/tickets/[ticketId]", params: { ticketId: "42" } });
    expect(pushHref({ targetType: "SETTLEMENT", targetId: 7 })).toEqual({
      pathname: "/artist/settlement/[settlementId]",
      params: { settlementId: "7" },
    });
    expect(pushHref({ targetType: "PAYOUT_ACCOUNT", targetId: "1" })).toBe(
      "/artist/settlement/payout",
    );
  });

  it("작가 문의 알림: 답변은 팬 대화로, 새 문의는 작가 앱으로", () => {
    expect(
      pushHref({ type: "PROJECT_INQUIRY_ANSWER", targetType: "PROJECT_INQUIRY", targetId: 5 }),
    ).toEqual({ pathname: "/inquiries/[inquiryId]", params: { inquiryId: "5" } });
    expect(
      pushHref({ type: "PROJECT_INQUIRY", targetType: "PROJECT_INQUIRY", targetId: "6" }),
    ).toEqual({ pathname: "/artist/inquiries/[inquiryId]", params: { inquiryId: "6" } });
    expect(toAppNotification({ notificationId: 3, type: "PROJECT_INQUIRY_ANSWER" }).category).toBe(
      "작가 답변",
    );
  });

  it("대상이 없거나 앱에 화면이 없으면 알림 목록", () => {
    expect(pushHref({ type: "OPERATION_NOTICE" })).toBe("/notifications");
    expect(pushHref({ targetType: "SUPPORT_INQUIRY", targetId: "3" })).toBe("/notifications");
  });

  it("새 알림 유형 이름", () => {
    expect(toAppNotification({ notificationId: 1, type: "REFUND_NOTICE" }).category).toBe(
      "환불 안내",
    );
    expect(toAppNotification({ notificationId: 2, type: "SETTLEMENT_NOTICE" }).category).toBe(
      "정산 안내",
    );
  });
});
