import { toCountryCode } from "@/shared/constants/country";
import {
  BUYER_NAME_MAX,
  buyerNameError,
  normalizeBuyerName,
} from "@/features/ticket/lib/buyerName";
import { formatCharge } from "@/features/ticket/lib/cardCharge";
import { toDotDate, toMonthDay, toRemainingLabel } from "@/features/ticket/lib/ticketDate";
import { ticketCountryLabel, toTicket, toTicketDetail } from "@/features/ticket/lib/toTicket";

const project = {
  projectId: 7,
  title: "단청 아크릴",
  thumbnailUrl: "https://cdn.example.com/a.webp",
  artistId: 3,
  artistName: "조각",
  status: "PAYMENT" as const,
};

describe("toTicket", () => {
  it("목록 항목을 화면 상태와 공동제작 정보로 바꾼다", () => {
    const ticket = toTicket({
      participationId: 27,
      status: "PAYMENT_PENDING",
      displayState: "PAYMENT_PENDING",
      boardingNumber: 12,
      quantity: 2,
      paymentAmount: 32000,
      paidCount: 3,
      participantCount: 10,
      project,
    });

    expect(ticket?.id).toBe("27");
    expect(ticket?.status).toBe("paymentDue");
    expect(ticket?.paymentAmount).toBe(32000);
    expect(ticket?.item).toMatchObject({
      id: "7",
      artistId: "3",
      status: "paying",
      boardingNumber: 12,
      myQuantity: 2,
      paidPeople: 3,
      totalPeople: 10,
    });
  });

  it("발송 완료만 수령 확인을 열고, 탑승 ID가 없으면 버린다", () => {
    expect(
      toTicket({ participationId: 1, status: "SHIPPED", displayState: "DEPARTED" })?.meta,
    ).toMatchObject({ canConfirmReceipt: true });
    expect(
      toTicket({ participationId: 1, status: "PRODUCTION", displayState: "DEPARTED" })?.meta,
    ).toMatchObject({ canConfirmReceipt: false });
    expect(toTicket({ status: "BOARDING" })).toBeNull();
  });

  it("목록의 탑승 접수 시각을 날짜로 담는다 (시간대 없는 KST)", () => {
    const ticket = toTicket({
      participationId: 3,
      status: "WAITING",
      displayState: "WAITING",
      boardedAt: "2026-11-26T23:30:00",
    });

    expect(ticket?.meta.boardedAt).toBe("2026.11.26");
    expect(toTicket({ participationId: 4, status: "BOARDING" })?.meta.boardedAt).toBeUndefined();
  });
});

describe("toTicketDetail", () => {
  it("타임라인의 날짜와 지금 단계를 진행 상황으로 옮긴다", () => {
    const ticket = toTicketDetail({
      participationId: 27,
      status: "DEPARTURE_PENDING",
      displayState: "DEPARTURE_PENDING",
      project: { ...project, status: "TAKEN_DOWN" },
      boardedAt: "2026-11-06T10:00:00",
      timeline: [
        { step: "BOARDED", date: "2026-11-06", current: false },
        { step: "PAYMENT", date: "2026-11-19", current: true },
      ],
      payment: { paymentId: 501, method: "CARD", paidAt: "2026-11-19T12:00:00" },
      amounts: { itemAmount: 20000, totalAmount: 32000 },
    });

    expect(ticket?.meta.steps).toEqual({ boarded: "11.06", paid: "11.19" });
    expect(ticket?.meta.currentStep).toBe("paid");
    expect(ticket?.meta.boardedAt).toBe("2026.11.06");
    expect(ticket?.item.closed).toBe("removed");
    expect(ticket?.payment).toMatchObject({ paymentId: 501, method: "card" });
    expect(ticket?.amounts).toMatchObject({ goods: 20000, total: 32000, tax: 0 });
  });
});

describe("ticket 날짜·금액 표시", () => {
  it("날짜만 오는 값은 시간대 변환 없이 읽는다", () => {
    expect(toDotDate("2026-01-01")).toBe("2026.01.01");
    expect(toMonthDay("2026-01-01")).toBe("01.01");
  });

  it("남은 시간을 일·시간·분으로 줄여 쓴다", () => {
    const now = new Date("2026-11-20T00:00:00+09:00");

    expect(toRemainingLabel("2026-11-22T14:00:00", now)).toBe("2일 14시간");
    expect(toRemainingLabel("2026-11-20T03:20:00", now)).toBe("3시간 20분");
    expect(toRemainingLabel("2026-11-19T00:00:00", now)).toBe("0분");
  });

  it("카드 청구액은 통화 최소 단위로 읽는다", () => {
    expect(formatCharge(2428, "USD")).toBe("US$24.28");
    expect(formatCharge(12000, "KRW")).toBe("₩12,000");
    expect(formatCharge(undefined, "USD")).toBeUndefined();
  });
});

describe("카드 결제 구매자 실명", () => {
  it("앞뒤 공백을 지우고 사이 공백은 하나로", () => {
    expect(normalizeBuyerName("  Sato   Ken ")).toBe("Sato Ken");
  });

  it("라틴 · 한글 · 일본어 이름과 흔한 기호는 받는다", () => {
    expect(buyerNameError("Sato Ken")).toBeUndefined();
    expect(buyerNameError("홍길동")).toBeUndefined();
    expect(buyerNameError("佐藤 けん")).toBeUndefined();
    expect(buyerNameError("サトウ・ケン")).toBeUndefined();
    expect(buyerNameError("José O'Neil-Smith Jr.")).toBeUndefined();
  });

  it("비어 있으면 적어 달라고 한다", () => {
    expect(buyerNameError("")).toBe("이름을 적어 주세요");
    expect(buyerNameError("   ")).toBe("이름을 적어 주세요");
  });

  it("50자를 넘으면 안 된다", () => {
    expect(buyerNameError("a".repeat(BUYER_NAME_MAX))).toBeUndefined();
    expect(buyerNameError("a".repeat(BUYER_NAME_MAX + 1))).toBe("이름은 50자까지 적을 수 있어요");
  });

  it("숫자 · 이모지 · 기호만 있는 이름은 안 된다", () => {
    expect(buyerNameError("Sato 123")).toBe("이름은 글자로만 적어 주세요");
    expect(buyerNameError("Ken 😀")).toBe("이름은 글자로만 적어 주세요");
    expect(buyerNameError("ken@mail.com")).toBe("이름은 글자로만 적어 주세요");
    expect(buyerNameError("- .")).toBe("이름은 글자로만 적어 주세요");
  });
});

describe("회원 · 뱃표 나라", () => {
  it("서버 나라 코드를 앱 나라로, 모르는 값은 기본 나라", () => {
    expect(toCountryCode("US")).toBe("US");
    expect(toCountryCode("PH")).toBe("PH");
    expect(toCountryCode("ALL")).toBe("JP");
    expect(toCountryCode("KR")).toBe("JP");
    expect(toCountryCode(undefined)).toBe("JP");
  });

  it("뱃표는 자기 도착 나라 이름을 쓴다", () => {
    expect(ticketCountryLabel({ country: "US" })).toBe("미국");
    expect(ticketCountryLabel({})).toBe("일본");
  });
});
