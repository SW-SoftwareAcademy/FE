// Circle 사용자 제어형 지갑 SDK 래퍼. 화면은 이 파일을 직접 부르지 않고 훅(useCircleWallet 등)을 거친다.
import { WalletSdk } from "@circle-fin/w3s-pw-react-native-sdk";
import { env } from "@/shared/lib/env";

const CIRCLE_ENDPOINT = "https://api.circle.com/v1/w3s/";

// SDK 오류 코드 (types.ts ErrorCode)
const USER_CANCELED = "155701";
const SESSION_CODES = new Set(["155103", "155104", "155105"]);

export type CircleErrorKind = "canceled" | "session" | "failed";

export class CircleSdkError extends Error {
  readonly kind: CircleErrorKind;
  readonly code?: string;

  constructor(kind: CircleErrorKind, message: string, code?: string) {
    super(message);
    this.name = "CircleSdkError";
    this.kind = kind;
    this.code = code;
  }
}

const toCircleError = (error: unknown) => {
  const code = (error as { code?: string } | null)?.code;
  if (code === USER_CANCELED) return new CircleSdkError("canceled", "승인을 취소했어요", code);
  if (code && SESSION_CODES.has(code)) {
    return new CircleSdkError("session", "지갑 로그인이 만료됐어요. 다시 로그인해 주세요", code);
  }
  return new CircleSdkError(
    "failed",
    "지갑에서 처리하지 못했어요. 잠시 후 다시 시도해 주세요",
    code,
  );
};

let initPromise: Promise<void> | null = null;

const ensureInit = () => {
  initPromise ??= WalletSdk.init({ endpoint: CIRCLE_ENDPOINT, appId: env.circleAppId }).catch(
    (error: unknown) => {
      initPromise = null;
      throw toCircleError(error);
    },
  );
  return initPromise;
};

export const circleSdk = {
  async deviceId() {
    await ensureInit();
    return String(WalletSdk.getDeviceId());
  },

  // 이메일 OTP 화면(SDK)을 띄워 지갑 로그인. 성공하면 userToken · encryptionKey
  async verifyEmailOtp(session: {
    otpToken: string;
    deviceToken: string;
    deviceEncryptionKey: string;
  }) {
    await ensureInit();
    return new Promise<{ userToken: string; encryptionKey: string }>((resolve, reject) => {
      WalletSdk.verifyOTP(
        session.otpToken,
        session.deviceToken,
        session.deviceEncryptionKey,
        (result) => {
          if (result.userToken && result.encryptionKey) {
            resolve({ userToken: result.userToken, encryptionKey: result.encryptionKey });
          } else {
            reject(new CircleSdkError("failed", "지갑 로그인 정보를 받지 못했어요"));
          }
        },
        (error) => reject(toCircleError(error)),
      );
    });
  },

  // 서버가 만든 챌린지(지갑 만들기 · 결제 승인 등)를 사용자가 승인
  async execute(session: { userToken: string; encryptionKey: string }, challengeIds: string[]) {
    await ensureInit();
    return new Promise<void>((resolve, reject) => {
      WalletSdk.execute(
        session.userToken,
        session.encryptionKey,
        challengeIds,
        () => resolve(),
        (error) => reject(toCircleError(error)),
      );
    });
  },
};
