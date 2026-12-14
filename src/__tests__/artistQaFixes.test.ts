import { channelKindLabel } from "@/features/artistAccount/hooks/useOwnerProfile";
import {
  canSendReminder,
  cooldownUntilFromError,
  reminderRecipientCount,
  reminderResultMessage,
} from "@/features/artistHome/lib/reminderResult";
import { tierErrors, ZERO_PRICE_ERROR } from "@/features/artistSurvey/lib/surveyForm";
import { shipmentStateOf, shipmentTargets } from "@/features/shipManage/lib/shipmentTargets";
import type { ShipCountry } from "@/features/shipManage/types";
import {
  decisionRequiredCount,
  toDisplayStates,
  toStudioShip,
} from "@/features/studio/hooks/useStudioShipsQuery";
import { ApiError } from "@/shared/api/apiError";

// 공방 목록 훅이 날짜 선택 시트(화면 컴포넌트)까지 끌어와서 날짜 함수만 남긴다
jest.mock("@/shared/components/ui/DatePickerSheet", () =>
  jest.requireActual("@/shared/lib/dateKey"),
);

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

describe("결제 다시 알리기 (#206·207)", () => {
  it("수신 인원은 서버 값 그대로, 0명이면 보냈다고 하지 않는다", () => {
    expect(reminderRecipientCount({ notifiedCount: 2 })).toBe(2);
    expect(reminderRecipientCount({ notifiedCount: 5, recipientCount: 0 } as never)).toBe(0);
    expect(reminderResultMessage({ notifiedCount: 0 })).toBe(
      "지금 결제 알림을 받을 탑승자가 없어요",
    );
    expect(reminderResultMessage({ sentCount: 2 })).toBe("2명에게 결제 알림을 보냈어요");
    expect(reminderResultMessage({})).toBe("결제 알림을 보냈어요");
  });

  it("canRemind · 결제 기한 · 다음 발송 시각으로 버튼을 막는다", () => {
    const now = Date.parse("2026-12-14T00:00:00Z");
    const base = { pendingPeople: 2, now };
    expect(canSendReminder({ ...base, canRemind: true })).toBe(true);
    expect(canSendReminder({ ...base, canRemind: false })).toBe(false);
    expect(canSendReminder({ ...base, pendingPeople: 0, canRemind: true })).toBe(false);
    expect(canSendReminder({ ...base, paymentDeadline: "2026-12-13T09:00:00" })).toBe(false);
    expect(canSendReminder({ ...base, nextReminderAvailableAt: "2026-12-14T12:00:00Z" })).toBe(
      false,
    );
    expect(canSendReminder({ ...base, nextReminderAvailableAt: "2026-12-13T12:00:00Z" })).toBe(
      true,
    );
  });

  it("429 Retry-After 로 다음 가능 시각을 정한다", () => {
    const error = new ApiError({ status: 429, code: "X", message: "", retryAfterSeconds: 3600 });
    expect(cooldownUntilFromError(error, 0)).toBe(new Date(3600 * 1000).toISOString());
    expect(cooldownUntilFromError(new ApiError({ status: 409, code: "X", message: "" }))).toBe(
      undefined,
    );
  });
});

describe("발송 처리 빈 배 (#219)", () => {
  const country = (patch: Partial<ShipCountry>): ShipCountry => ({
    code: "JP",
    feeLabel: "",
    receiver: "",
    people: 0,
    quantity: 0,
    shipPeople: 0,
    shipQuantity: 0,
    shipped: false,
    ...patch,
  });

  it("보낼 탑승자가 있는 나라만 송장 입력 대상", () => {
    const jp = country({ code: "JP", pendingShipmentCount: 2, shipPeople: 2 });
    const ph = country({ code: "PH", pendingShipmentCount: 0 });
    const us = country({ code: "US", shipped: true, pendingShipmentCount: 0 });
    expect(shipmentStateOf(jp)).toBe("target");
    expect(shipmentStateOf(ph)).toBe("skip");
    expect(shipmentStateOf(us)).toBe("shipped");
    expect(shipmentTargets([jp, ph, us]).map((item) => item.code)).toEqual(["JP"]);
  });

  it("pendingShipmentCount 가 없으면 결제 완료 발송 인원으로 본다", () => {
    expect(shipmentStateOf(country({ shipPeople: 3 }))).toBe("target");
    expect(shipmentStateOf(country({ shipPeople: 0 }))).toBe("skip");
  });
});

describe("수요조사 단가 0원 (#227)", () => {
  it("0원 단가는 오류", () => {
    expect(tierErrors([{ quantity: "100", price: "0" }])[0]).toBe(ZERO_PRICE_ERROR);
    expect(tierErrors([{ quantity: "100", price: "" }])[0]).toBeUndefined();
    expect(
      tierErrors([
        { quantity: "10", price: "1000" },
        { quantity: "100", price: "0" },
      ])[1],
    ).toBe(ZERO_PRICE_ERROR);
  });
});

describe("내 공방 결정 필요 (#234)", () => {
  it("칩을 고르면 DECISION_REQUIRED 를 다른 상태와 함께 보낸다", () => {
    expect(toDisplayStates({ statuses: [], goodsTypes: [] })).toBeUndefined();
    expect(toDisplayStates({ statuses: [], goodsTypes: [], decisionRequired: true })).toEqual([
      "DECISION_REQUIRED",
    ]);
    expect(
      toDisplayStates({ statuses: ["recruiting"], goodsTypes: [], decisionRequired: true }),
    ).toEqual(["RECRUITING", "DECISION_REQUIRED"]);
  });

  it("counts 에 키가 없으면 숫자를 모른다", () => {
    expect(decisionRequiredCount({ DECISION_REQUIRED: 2 })).toBe(2);
    expect(decisionRequiredCount({ RECRUITING: 1 })).toBeUndefined();
    expect(decisionRequiredCount(undefined)).toBeUndefined();
  });

  it("항목의 decisionRequired 를 배지에 쓴다", () => {
    expect(
      toStudioShip({ id: 1, type: "PROJECT", displayState: "FAILED", decisionRequired: true })
        .decisionRequired,
    ).toBe(true);
    expect(
      toStudioShip({ id: 2, type: "PROJECT", displayState: "RECRUITING" }).decisionRequired,
    ).toBe(false);
  });
});

describe("연락 채널 (#244)", () => {
  it("메뉴 · 연락 채널 화면이 같은 주소로 종류를 정한다", () => {
    expect(channelKindLabel("https://discord.gg/haneul")).toBe("디스코드");
    expect(channelKindLabel("https://open.kakao.com/o/abc")).toBe("카카오톡 오픈채팅");
    expect(channelKindLabel("")).toBeUndefined();
  });
});
