import * as Clipboard from "expo-clipboard";
import { toSettlementItem } from "@/features/artistAccount/hooks/useSettlements";
import { toReceivedInquiry } from "@/features/artistInquiry/lib/receivedInquiry";
import { notificationHref, pushHref } from "@/features/notification/lib/toAppNotification";
import {
  isShipmentReady,
  isTrackingLink,
  shipmentErrorMessage,
  shipmentInputErrors,
} from "@/features/shipManage/lib/shipmentInput";
import { draftToPreview } from "@/features/shipRegister/lib/shipPreview";
import type { ShipDraft } from "@/features/shipRegister/types";
import { ApiError } from "@/shared/api/apiError";
import { copyText } from "@/shared/lib/copyText";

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
jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));

describe("받은 문의 카드 (#247)", () => {
  it("제목은 공동제작 이름, 본문은 preview 로 (이름이 두 번 나오지 않게)", () => {
    const row = toReceivedInquiry({
      inquiryId: 1,
      title: "노을 등대 퍼즐",
      projectTitle: "노을 등대 퍼즐",
      preview: "배송은 언제쯤 시작하나요?",
    });
    expect(row.projectTitle).toBe("노을 등대 퍼즐");
    expect(row.preview).toBe("배송은 언제쯤 시작하나요?");
  });

  it("preview 가 없으면 공동제작 이름을 되풀이하지 않는다", () => {
    const row = toReceivedInquiry({ inquiryId: 2, title: "고래", projectTitle: "고래" });
    expect(row.preview).toBe("");
  });

  it("상대 시간 문자열을 만들지 않고 createdAt 을 넘긴다 (#135, 화면에서 현재 언어로)", () => {
    const row = toReceivedInquiry({ inquiryId: 3, createdAt: "2026-11-20T20:00:00" });
    expect(row.createdAt).toBe("2026-11-20T20:00:00");
    expect(row).not.toHaveProperty("timeLabel");
  });
});

describe("판매·정산 공동제작 상태 (#253)", () => {
  it("정산 전이어도 공동제작 상태는 projectDisplayState 로", () => {
    const item = toSettlementItem({
      projectId: 3,
      status: "NOT_SETTLED",
      projectStatus: "PAYMENT",
      projectDisplayState: "PAYMENT",
    });
    expect(item.summary).toBe("결제 진행 중");
    expect(item.stateLabel).toBe("정산 생성 전");
  });

  it("표시 상태가 없으면 projectStatus, 둘 다 없으면 '모집 중'으로 채우지 않는다", () => {
    expect(toSettlementItem({ projectId: 4, projectStatus: "TAKEN_DOWN" }).summary).toBe("내려감");
    expect(toSettlementItem({ projectId: 5 }).summary).toBe("");
  });
});

describe("작가 운영 안내 알림 이동 (#282)", () => {
  it("운영 안내의 공동제작 대상은 작가용 배 관리로", () => {
    expect(notificationHref({ type: "PROJECT", id: "9" }, "OPERATION_NOTICE")).toEqual({
      pathname: "/artist/ship/[shipId]",
      params: { shipId: "9" },
    });
    expect(pushHref({ type: "OPERATION_NOTICE", targetType: "PROJECT", targetId: 9 })).toEqual({
      pathname: "/artist/ship/[shipId]",
      params: { shipId: "9" },
    });
  });

  it("팬 알림의 공동제작 대상은 그대로 팬 상세로", () => {
    expect(notificationHref({ type: "PROJECT", id: "9" }, "NEW_PROJECT")).toEqual({
      pathname: "/coproductions/[coproductionId]",
      params: { coproductionId: "9" },
    });
  });
});

describe("발송 처리 입력 (#215 · #216)", () => {
  const base = { carrier: "DHL", tracking: "", link: "", shipped: false };

  it("송장 번호는 업체별 패턴을 강제하지 않고 50자까지만", () => {
    expect(isShipmentReady({ ...base, tracking: "abc" })).toBe(true);
    expect(shipmentInputErrors({ ...base, tracking: "1".repeat(51) }).tracking).toBeDefined();
  });

  it("조회 링크는 http(s) + 도메인만", () => {
    expect(isTrackingLink("notaurl")).toBe(false);
    expect(isTrackingLink("https://")).toBe(false);
    expect(isTrackingLink("https://track.example.com/a?b=1")).toBe(true);
    expect(isShipmentReady({ ...base, tracking: "EE1", link: "notaurl" })).toBe(false);
    expect(isShipmentReady({ ...base, tracking: "EE1", link: "http://dhl.com" })).toBe(true);
  });

  it("400 은 입력 확인 문구로", () => {
    const error = new ApiError({ status: 400, code: "COMMON400", message: "trackingUrl invalid" });
    expect(shipmentErrorMessage(error)).toBe("송장 번호나 배송 조회 링크를 다시 확인해 주세요");
  });
});

describe("공동제작 등록 미리보기 (#290)", () => {
  const draft: ShipDraft = {
    photos: [],
    title: "달토끼 키링",
    price: "12000",
    targetAmount: "120000",
    maxPerPerson: "",
    countries: ["JP"],
    size: "",
    material: "",
    composition: "",
    kStory: "",
    intro: { ko: "", ja: "", en: "" },
    filled: [],
  };

  it("사진이 없으면 예시 사진 대신 빈 이미지, 가격은 ₩ 표기", () => {
    const preview = draftToPreview(draft, { name: "하린" });
    expect(preview.images).toEqual([""]);
    expect(preview.priceText).toBe("₩12,000");
    expect(preview.goalQuantity).toBe(10);
    expect(preview.shippingCountries).toEqual([]);
  });

  it("마감일은 입력값으로 남은 기간을 만든다 (없으면 미정)", () => {
    const now = new Date("2026-12-14T03:00:00Z");
    expect(draftToPreview(draft, { name: "하린" }, now).remainingLabel).toBe("미정");
    const withDeadline = draftToPreview(
      { ...draft, deadline: "2026-12-20" },
      { name: "하린" },
      now,
    );
    expect(withDeadline.remainingLabel).toMatch(/^6일/);
    expect(withDeadline.fundingPeriod).toBe("2026.12.14 ~ 12.20");
  });
});

describe("판매 문구 복사 (#264)", () => {
  it("공유 창 대신 클립보드에 복사한다", async () => {
    await expect(copyText("hello")).resolves.toBe("copied");
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith("hello");
  });
});
