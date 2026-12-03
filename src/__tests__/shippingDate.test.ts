import {
  DEADLINE_PAST_SHIPPING_MESSAGE,
  extendPastShipping,
  shipActionErrorMessage,
} from "@/features/shipManage/lib/shipActionError";
import { toManagedShip } from "@/features/shipManage/lib/shipState";
import { toRegistration } from "@/features/shipRegister/lib/toRegistration";
import { emptyShipDraft, validateShipDraft } from "@/features/shipRegister/lib/shipForm";
import {
  addDays,
  minShippingDateKey,
  registerPaymentDueKey,
  shippingDateError,
} from "@/features/shipRegister/lib/shippingDate";
import type { ShipDraft } from "@/features/shipRegister/types";
import { toEscrowTerms } from "@/features/ticket/lib/toTicket";
import { describeEscrow } from "@/features/web3/lib/escrowText";
import { ApiError } from "@/shared/api/apiError";

// 등록 폼 검사가 날짜 선택 시트(화면 컴포넌트)까지 끌어와서 날짜 함수만 남긴다
jest.mock("@/shared/components/ui/DatePickerSheet", () =>
  jest.requireActual("@/shared/lib/dateKey"),
);

const TODAY = "2026-12-04";

describe("예상 발송일 날짜 계산", () => {
  it("날짜를 더하면 달 · 해를 넘긴다", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(registerPaymentDueKey("2026-12-20")).toBe("2026-12-22");
  });

  it("고를 수 있는 첫날은 결제 마감 · 오늘의 다음 날 중 늦은 날", () => {
    expect(minShippingDateKey("2026-12-22", TODAY)).toBe("2026-12-23");
    expect(minShippingDateKey("2026-12-01", TODAY)).toBe("2026-12-05");
    expect(minShippingDateKey(undefined, TODAY)).toBe("2026-12-05");
  });

  it("오늘 · 결제 마감 날짜보다 뒤여야 한다", () => {
    expect(shippingDateError(undefined, "2026-12-22", TODAY)).toBe("예상 발송일을 골라 주세요");
    expect(shippingDateError(TODAY, undefined, TODAY)).toBe("예상 발송일은 오늘보다 뒤여야 해요");
    expect(shippingDateError("2026-12-22", "2026-12-22", TODAY)).toBe(
      "예상 발송일은 결제 마감(12월 22일)보다 뒤여야 해요",
    );
    expect(shippingDateError("2026-12-23", "2026-12-22", TODAY)).toBeUndefined();
  });
});

describe("공동제작 등록 · 예상 발송일", () => {
  const draft = (patch: Partial<ShipDraft>): ShipDraft => ({
    ...emptyShipDraft(),
    title: "키링",
    goodsType: "keyring" as ShipDraft["goodsType"],
    price: "10000",
    targetAmount: "100000",
    deadline: "2099-12-20",
    countries: ["JP"],
    ...patch,
  });

  it("비어 있거나 결제 마감(모집 마감 + 2일)보다 앞서면 막는다", () => {
    expect(validateShipDraft(draft({})).shippingDate).toBe("예상 발송일을 골라 주세요");
    expect(validateShipDraft(draft({ shippingDate: "2099-12-22" })).shippingDate).toContain(
      "결제 마감",
    );
    expect(validateShipDraft(draft({ shippingDate: "2099-12-23" })).shippingDate).toBeUndefined();
  });

  it("등록 요청에 날짜만 보낸다", () => {
    const body = toRegistration(draft({ shippingDate: "2099-12-23" }), [1]);
    expect(body.expectedShippingDate).toBe("2099-12-23");
    expect(body.fundingEndDate).toBe("2099-12-20");
  });
});

describe("배 관리 · 예상 발송일", () => {
  it("발송일 · 결제 마감 날짜와 바꿀 수 있는지", () => {
    const paying = toManagedShip({
      projectId: 3,
      status: "PAYMENT",
      version: 4,
      fundingEndAt: "2026-12-10T23:59:59",
      paymentDeadline: "2026-12-12T23:59:59",
      expectedShippingDate: "2027-01-15",
    });
    expect(paying.expectedShipKey).toBe("2027-01-15");
    expect(paying.paymentDueKey).toBe("2026-12-12");
    expect(paying.canEditShipDate).toBe(true);

    const recruiting = toManagedShip({
      projectId: 3,
      status: "RECRUITING",
      fundingEndAt: "2026-12-10T23:59:59",
    });
    expect(recruiting.expectedShipKey).toBeUndefined();
    // 결제 마감이 아직 없으면 모집 마감 + 2일
    expect(recruiting.paymentDueKey).toBe("2026-12-12");

    expect(toManagedShip({ projectId: 3, status: "PRODUCTION" }).canEditShipDate).toBe(false);
  });

  it("연장이 발송일에 닿으면 (PROJECT409_52) 앱 문구로 알린다", () => {
    const conflict = new ApiError({ status: 409, code: "PROJECT409_52", message: "server" });
    expect(shipActionErrorMessage(conflict, "fallback")).toBe(DEADLINE_PAST_SHIPPING_MESSAGE);
    const version = new ApiError({ status: 409, code: "PROJECT409_50", message: "버전이 달라요" });
    expect(shipActionErrorMessage(version, "fallback")).toBe("버전이 달라요");
  });

  it("결제 기한 연장 날짜가 발송일 이후면 미리 막는다", () => {
    expect(extendPastShipping("2027-01-15", "2027-01-15")).toBe(true);
    expect(extendPastShipping("2027-01-14", "2027-01-15")).toBe(false);
    expect(extendPastShipping("2027-01-20", undefined)).toBe(false);
  });
});

describe("결제 조회 · 안전결제 조건", () => {
  it("작가 지갑 · 발송 기한을 옮긴다", () => {
    const terms = toEscrowTerms({
      method: { type: "USDC" },
      artistWalletAddress: " 0xabc ",
      shipDeadline: "2027-01-15T23:59:59",
    });
    expect(terms).toEqual({
      artistWalletAddress: "0xabc",
      shipDeadline: "2027-01-15T23:59:59",
      shipDeadlineLabel: "1월 15일",
      shipDeadlineMissing: false,
    });
  });

  it("null 이면 발송 기한이 없다고 보고, 키가 없거나 카드면 막지 않는다", () => {
    expect(
      toEscrowTerms({ shipDeadline: null, artistWalletAddress: null }).shipDeadlineMissing,
    ).toBe(true);
    expect(
      toEscrowTerms({ method: { type: "CARD" }, shipDeadline: null }).shipDeadlineMissing,
    ).toBe(false);
    expect(toEscrowTerms({}).shipDeadlineMissing).toBe(false);
    expect(toEscrowTerms(undefined)).toEqual({ shipDeadlineMissing: false });
  });

  it("안전결제 안내는 서버 발송 기한을 먼저 쓴다", () => {
    const status = {
      orderId: "0x1",
      state: "FUNDED" as const,
      amount: "12500000",
      shipDeadline: "2026-12-31T14:59:59.000Z",
      pending: null,
      transactions: [],
      nextActions: [],
    };
    expect(describeEscrow(status, "2027-01-15T12:00:00")?.[1]).toContain("1월 15일까지");
    expect(describeEscrow(status, undefined)?.[1]).toContain("12월 31일까지");
  });
});
