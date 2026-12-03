import { toSettlementDetail } from "@/features/artistAccount/hooks/useSettlements";
import { toManagedShip } from "@/features/shipManage/lib/shipState";
import type { StudioProjectDetail } from "@/shared/api/generated/model/studioProjectDetail";
import { setAppLanguage } from "@/shared/i18n";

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

const FUTURE = "2099-12-31T23:59:59";

const payingDetail = (allowedActions: string[]): StudioProjectDetail =>
  ({
    projectId: 7,
    version: 3,
    status: "PAYMENT",
    paymentDeadline: FUTURE,
    allowedActions,
  }) as StudioProjectDetail;

describe("배 관리 · 결제 완료 처리", () => {
  it("COMPLETE_PAYMENT 가 오면 결제 마감 뒤 화면으로 본다", () => {
    const ship = toManagedShip(payingDetail(["COMPLETE_PAYMENT"]));
    expect(ship.status).toBe("paying");
    expect(ship.paymentExpired).toBe(true);
    expect(ship.allowedActions).toContain("COMPLETE_PAYMENT");
    expect(ship.version).toBe(3);
  });

  it("허용 동작이 없고 마감 전이면 결제 진행 중이다", () => {
    expect(toManagedShip(payingDetail([])).paymentExpired).toBe(false);
  });

  it("결제 완료 처리 뒤(PAYMENT_COMPLETE)는 제작 시작 전이다", () => {
    const ship = toManagedShip({
      projectId: 7,
      status: "PRODUCTION",
      displayState: "PAYMENT_COMPLETE",
      allowedActions: ["START_PRODUCTION"],
    } as StudioProjectDetail);
    expect(ship.status).toBe("paid");
  });
});

describe("정산 상세 · 결제 수단별", () => {
  afterEach(() => setAppLanguage("ko"));

  it("수량·건수를 줄 이름에 붙인다", () => {
    const detail = toSettlementDetail({
      card: { grossAmount: 120000, quantity: 12, paymentCount: 5 },
      usdc: { grossAmount: 30000, quantity: 3, paymentCount: 2 },
    });
    expect(detail.cardLabel).toBe("카드 결제 · 12개 (5건)");
    expect(detail.cardAmount).toBe(120000);
    expect(detail.usdcLabel).toBe("USDC 결제 · 3개 (2건)");
    expect(detail.usdcAmount).toBe(30000);
  });

  it("수량이 없으면 이름만, 건수가 없으면 수량만 보인다", () => {
    const detail = toSettlementDetail({ card: { grossAmount: 0 }, usdc: { quantity: 0 } });
    expect(detail.cardLabel).toBe("카드 결제");
    expect(detail.usdcLabel).toBe("USDC 결제 · 0개");
  });

  it("영어로 바꾸면 결제 수단 이름도 바뀐다", async () => {
    await setAppLanguage("en");
    const detail = toSettlementDetail({ card: { quantity: 12, paymentCount: 5 } });
    expect(detail.cardLabel).toBe("Card payment · 12 items (5 payments)");
  });
});
