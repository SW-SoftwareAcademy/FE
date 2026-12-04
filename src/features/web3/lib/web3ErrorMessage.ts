// 지갑 · 안전결제 오류를 사용자 문구로 (서명 거절 · 네트워크 · 지갑 로그인 만료 · 조건 불일치)
import { CircleSdkError } from "@/features/web3/lib/circleSdk";
import {
  insufficientBalanceMessage,
  parseInsufficientBalance,
} from "@/features/web3/lib/paymentBalance";
import { toApiError } from "@/shared/api/apiError";
import { unavailableReasonMessage } from "@/features/web3/lib/unavailableReason";

export const isCanceled = (error: unknown) =>
  error instanceof CircleSdkError && error.kind === "canceled";

const SERVER_MESSAGE: Record<string, string> = {
  WEB3_401_02: "지갑 로그인이 만료됐어요. 내 지갑에서 다시 로그인해 주세요",
  WEB3_409_01: "지금은 할 수 없는 요청이에요. 상태를 다시 확인해 주세요",
  WEB3_409_02: "같은 요청을 처리하고 있어요. 잠시 후 확인해 주세요",
  WEB3_422_01: "USDC 잔액이 부족해요",
  WEB3_502_01: "지갑 서비스에 연결하지 못했어요",
  WEB3_503_01: "블록체인 확인이 늦어지고 있어요. 잠시 후 다시 확인해 주세요",
};

export const web3ErrorMessage = (error: unknown, fallback = "처리하지 못했어요") => {
  if (error instanceof CircleSdkError) return error.message;
  const apiError = toApiError(error);
  if (apiError.isNetworkError) return "네트워크 연결을 확인해 주세요";
  // 잔액 부족은 필요 금액 · 지금 잔액 · 테스트 USDC 받는 곳까지 알려 준다
  const insufficient = parseInsufficientBalance(apiError);
  if (insufficient) return insufficientBalanceMessage(insufficient);
  if (apiError.code === "WEB3_409_01") {
    const reason = unavailableReasonMessage(apiError.data);
    if (reason) return reason;
  }
  return SERVER_MESSAGE[apiError.code] ?? (apiError.message || fallback);
};
