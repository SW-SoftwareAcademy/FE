// 안전결제 전 잔액 확인 · 잔액 부족(422 WEB3_422_01) 안내. 금액은 USDC 최소 단위(6자리) bigint 로만 비교한다
import type { EscrowDemo } from "@/features/web3/api/escrowApi";
import { formatUnits, parseUnits } from "@/features/web3/lib/usdcUnits";
import { toApiError } from "@/shared/api/apiError";
import { tr } from "@/shared/i18n";

export const FAUCET_GUIDE = "테스트 USDC는 faucet.circle.com 에서 Base Sepolia로 받을 수 있어요";

const toUnits = (value: string | null | undefined) =>
  value && /^\d+$/.test(value) ? BigInt(value) : null;

// 서버 demo 가 null 이면 시연 아님(나누기 없음), 아직 모르면(undefined) 앱 설정값을 쓴다
export const effectiveDivisor = (demo: EscrowDemo | null | undefined, envDivisor: number) => {
  if (demo === undefined) return Math.max(1, Math.floor(envDivisor));
  return Math.max(1, Math.floor(demo?.amountDivisor ?? 1));
};

// 화면 USDC 금액("12.34") → 체인에 보관할 최소 단위 (시연은 1/divisor)
export const requiredUnits = (usdc: string, divisor = 1) => {
  try {
    return parseUnits(usdc) / BigInt(Math.max(1, Math.floor(divisor)));
  } catch {
    return 0n;
  }
};

export interface BalanceCheck {
  // 잔액을 아직 모르면 null (결제 요청 전에 다시 확인)
  shortfall: bigint | null;
  gasEmpty: boolean;
}

// 결제 정보의 usdcBalance 가 있으면 그 값을, null 이면(Circle 지갑) wallets/me/balance 값을 쓴다
export const checkBalance = (input: {
  required: bigint;
  usdcBalance?: string | null;
  wallet?: { amount: string; gasAmount: string } | null;
}): BalanceCheck => {
  const balance = toUnits(input.usdcBalance) ?? toUnits(input.wallet?.amount);
  const shortfall =
    balance === null ? null : input.required > balance ? input.required - balance : 0n;
  return { shortfall, gasEmpty: input.wallet?.gasAmount === "0" };
};

export interface InsufficientBalance {
  required: string;
  balance: string;
}

// 422 WEB3_422_01 의 data.required · data.balance (최소 단위 문자열)
export const parseInsufficientBalance = (error: unknown): InsufficientBalance | null => {
  const apiError = toApiError(error);
  if (apiError.code !== "WEB3_422_01") return null;
  const data = (apiError.data ?? {}) as { required?: unknown; balance?: unknown };
  const required = typeof data.required === "string" ? data.required : String(data.required ?? "");
  const balance = typeof data.balance === "string" ? data.balance : String(data.balance ?? "");
  if (!/^\d+$/.test(required) || !/^\d+$/.test(balance)) return null;
  return { required, balance };
};

export const insufficientBalanceMessage = ({ required, balance }: InsufficientBalance) =>
  `${tr("USDC 잔액이 부족해요 · 필요 {{required}} USDC · 잔액 {{balance}} USDC", {
    required: formatUnits(required),
    balance: formatUnits(balance),
  })}\n${tr(FAUCET_GUIDE)}`;
