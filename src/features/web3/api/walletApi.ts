// 지갑 API (backend-api.md 3장). 금액은 USDC 최소 단위(6자리) 문자열로 온다
import { web3Request } from "@/features/web3/api/web3Client";

export interface EmailOtpSession {
  deviceToken: string;
  deviceEncryptionKey: string;
  otpToken: string;
}

export interface CircleWalletInfo {
  walletId: string;
  address: string;
  blockchain: string;
  accountType: string;
}

export interface WalletBalance {
  token: "USDC";
  decimals: number;
  amount: string;
  gasAmount: string;
}

export type ActivityKind = "DEPOSIT" | "REFUND" | "RELEASE" | "DISPUTE" | "TRANSFER";
export type ActivityStatus = "PENDING" | "CONFIRMED" | "FAILED";
export type ActivityDirection = "IN" | "OUT" | "NONE";

export interface WalletActivity {
  txHash: string | null;
  kind: ActivityKind;
  direction: ActivityDirection;
  orderId: string | null;
  participationId: number | null;
  amount: string;
  status: ActivityStatus;
  createdAt: string;
  explorerUrl: string | null;
}

export interface WalletActivityPage {
  content: WalletActivity[];
  pageInfo: { page: number; size: number; totalElements: number; totalPages: number };
}

export const walletApi = {
  requestEmailOtp: (body: { email: string; deviceId: string }) =>
    web3Request<EmailOtpSession>({
      url: "/api/v1/web3/wallets/email-otp",
      method: "POST",
      data: body,
    }),
  initialize: () =>
    web3Request<{ challengeId: string | null; alreadyInitialized: boolean }>({
      url: "/api/v1/web3/wallets",
      method: "POST",
    }),
  me: () => web3Request<CircleWalletInfo>({ url: "/api/v1/web3/wallets/me", method: "GET" }),
  balance: () =>
    web3Request<WalletBalance>({ url: "/api/v1/web3/wallets/me/balance", method: "GET" }),
  transactions: (params: { page: number; size: number }) =>
    web3Request<WalletActivityPage>({
      url: "/api/v1/web3/wallets/me/transactions",
      method: "GET",
      params,
    }),
};
