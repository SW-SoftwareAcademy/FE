import { buildChatEntries, inquiryTitle, toChatEntries } from "@/features/support/lib/inquiryChat";

describe("1:1 문의 대화", () => {
  it("제목은 내용 첫 줄, 길면 30자에서 자른다", () => {
    expect(inquiryTitle("  배송이 안 와요\n주문 번호는 12번이에요")).toBe("배송이 안 와요");
    expect(inquiryTitle("가".repeat(40))).toBe(`${"가".repeat(30)}…`);
  });

  it("오래된 문의부터 날짜 구분선 · 내 문의 · 답변 순서로 만든다", () => {
    const entries = toChatEntries([
      {
        inquiryId: 2,
        category: "PAYMENT",
        title: "결제",
        content: "카드 결제가 안 돼요",
        status: "WAITING",
        createdAt: "2026-11-30T10:00:00",
      },
      {
        inquiryId: 1,
        category: "SHIPPING",
        title: "배송",
        content: "배송 언제 와요?",
        status: "ANSWERED",
        createdAt: "2026-11-29T09:00:00",
        answer: { content: "다음 주에 출발해요", answeredAt: "2026-11-29T15:00:00" },
      },
    ]);

    expect(entries.map((entry) => entry.type)).toEqual(["date", "mine", "answer", "date", "mine"]);
    expect(entries[1]).toMatchObject({ category: "배송", text: "배송 언제 와요?", waiting: false });
    expect(entries[2]).toMatchObject({ name: "조각보 고객센터", text: "다음 주에 출발해요" });
    expect(entries[4]).toMatchObject({ category: "결제", waiting: true });
  });

  it("작가 문의는 비밀글 표시와 답변한 작가 이름을 쓴다", () => {
    const entries = buildChatEntries(
      [
        {
          inquiryId: 3,
          content: "색상 더 나와요?",
          secret: true,
          createdAt: "2026-12-01T10:00:00",
          answer: { content: "네!", answeredBy: "모란", answeredAt: "2026-12-01T12:00:00" },
        },
      ],
      { label: () => "", answerName: (detail) => detail.answer?.answeredBy ?? "작가" },
    );

    expect(entries[1]).toMatchObject({ type: "mine", category: "", secret: true, waiting: false });
    expect(entries[2]).toMatchObject({ type: "answer", name: "모란", text: "네!" });
  });
});
