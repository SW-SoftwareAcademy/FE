import { create } from "zustand";

// Circle 지갑 로그인 정보. encryptionKey 는 결제 승인에만 쓰는 민감값이라 기기에 저장하지 않고 메모리에만 둔다
// (앱을 다시 켜면 지갑 연결을 한 번 더 누르면 된다. PIN 은 결제 승인 때만)
interface CircleSessionState {
  userToken: string | null;
  encryptionKey: string | null;
  setSession: (session: { userToken: string; encryptionKey: string }) => void;
  clear: () => void;
}

export const useCircleSessionStore = create<CircleSessionState>()((set) => ({
  userToken: null,
  encryptionKey: null,
  setSession: ({ userToken, encryptionKey }) => set({ userToken, encryptionKey }),
  clear: () => set({ userToken: null, encryptionKey: null }),
}));
