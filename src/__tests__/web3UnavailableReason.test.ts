import { unavailableReasonMessage } from "@/features/web3/lib/unavailableReason";

describe("안전결제를 열 수 없는 이유 (409 WEB3_409_01)", () => {
  it("data.reason 별 안내", () => {
    expect(unavailableReasonMessage({ reason: "BUYER_WALLET_REQUIRED" })).toBe(
      "지갑을 먼저 등록해 주세요",
    );
    expect(unavailableReasonMessage({ reason: "ARTIST_WALLET_REQUIRED" })).toContain("작가가");
    expect(unavailableReasonMessage({ reason: "SHIP_DEADLINE_REQUIRED" })).toContain("예상 발송일");
  });

  it("지난 발송 기한만 오면 기한 지남 안내, 모르는 값은 서버 문구로", () => {
    expect(unavailableReasonMessage({ shipDeadline: "2020-01-01T23:59:59+09:00" })).toBe(
      "발송 기한이 지나 안전결제를 열 수 없어요",
    );
    expect(unavailableReasonMessage({ shipDeadline: "2999-01-01T23:59:59+09:00" })).toBeUndefined();
    expect(unavailableReasonMessage({ reason: "OTHER" })).toBeUndefined();
    expect(unavailableReasonMessage(undefined)).toBeUndefined();
  });
});
