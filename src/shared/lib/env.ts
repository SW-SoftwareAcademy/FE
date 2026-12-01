export const env = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? "",
  portoneStoreId: process.env.EXPO_PUBLIC_PORTONE_STORE_ID ?? "",
  portoneChannelKey: process.env.EXPO_PUBLIC_PORTONE_CHANNEL_KEY ?? "",
  // Web3 안전결제 API (시연 서버 또는 같은 인터페이스의 팀 백엔드). 비어 있으면 지갑은 기존 mock 으로 동작
  web3ApiBaseUrl: (process.env.EXPO_PUBLIC_WEB3_API_BASE_URL ?? "").replace(/\/$/, ""),
  // 시연 서버 DEMO_AMOUNT_DIVISOR 와 같은 값: 시연은 가격을 이 값으로 나눠 보관 (1 이면 그대로)
  web3DemoAmountDivisor: Math.max(
    1,
    Math.floor(Number(process.env.EXPO_PUBLIC_WEB3_DEMO_AMOUNT_DIVISOR) || 1),
  ),
  // Circle 사용자 제어형 지갑 App ID (공개값)
  circleAppId: process.env.EXPO_PUBLIC_CIRCLE_APP_ID ?? "",
  // Google 로그인 OAuth 클라이언트 ID (공개 식별자). Web = 서버가 ID 토큰을 검증하는 audience
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "",
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "",
};

// 실제 지갑(Circle · Base Sepolia 테스트넷)을 쓸 수 있는지
export const isWeb3Enabled = Boolean(env.web3ApiBaseUrl && env.circleAppId);
