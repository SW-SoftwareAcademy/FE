export const env = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? "",
  portoneStoreId: process.env.EXPO_PUBLIC_PORTONE_STORE_ID ?? "",
  portoneChannelKey: process.env.EXPO_PUBLIC_PORTONE_CHANNEL_KEY ?? "",
  // Web3 안전결제 API (시연 서버 또는 같은 인터페이스의 팀 백엔드). 비어 있으면 지갑은 기존 mock 으로 동작
  web3ApiBaseUrl: (process.env.EXPO_PUBLIC_WEB3_API_BASE_URL ?? "").replace(/\/$/, ""),
  // Circle 사용자 제어형 지갑 App ID (공개값)
  circleAppId: process.env.EXPO_PUBLIC_CIRCLE_APP_ID ?? "",
};

// 실제 지갑(Circle · Base Sepolia 테스트넷)을 쓸 수 있는지
export const isWeb3Enabled = Boolean(env.web3ApiBaseUrl && env.circleAppId);
