// 409 WEB3_409_01 의 data.reason: 안전결제를 열 수 없는 이유 (서버가 이 순서로 확인, 12/04)
const UNAVAILABLE_REASON: Record<string, string> = {
  BUYER_WALLET_REQUIRED: "지갑을 먼저 등록해 주세요",
  ARTIST_WALLET_REQUIRED: "작가가 아직 지갑을 만들지 않아 안전결제를 열 수 없어요",
  SHIP_DEADLINE_REQUIRED: "예상 발송일이 없어 안전결제를 열 수 없어요",
};
const SHIP_DEADLINE_PASSED = "발송 기한이 지나 안전결제를 열 수 없어요";

export const unavailableReasonMessage = (data: unknown) => {
  if (!data || typeof data !== "object") return undefined;
  const { reason, shipDeadline } = data as { reason?: unknown; shipDeadline?: unknown };
  if (typeof reason === "string" && UNAVAILABLE_REASON[reason]) return UNAVAILABLE_REASON[reason];
  // 예상 발송일이 이미 지났으면 reason 없이 data.shipDeadline 만 온다
  if (typeof shipDeadline === "string" && shipDeadline && Date.parse(shipDeadline) <= Date.now())
    return SHIP_DEADLINE_PASSED;
  return undefined;
};
