// 웹 미리보기용 Circle SDK 대신. Circle 지갑 SDK 는 iOS·Android 네이티브 모듈만 있어서
// 웹에서 불러오면 앱 전체가 열리지 않는다. 웹에서는 지갑 기능만 '앱에서 이용' 안내로 막는다.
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

const unsupported = () =>
  Promise.reject(new CircleSdkError("failed", "지갑은 조각보 앱에서 이용할 수 있어요"));

export const circleSdk = {
  deviceId: (): Promise<string> => unsupported(),
  verifyEmailOtp: (_session: {
    otpToken: string;
    deviceToken: string;
    deviceEncryptionKey: string;
  }): Promise<{ userToken: string; encryptionKey: string }> => unsupported(),
  execute: (
    _session: { userToken: string; encryptionKey: string },
    _challengeIds: string[],
  ): Promise<void> => unsupported(),
};
