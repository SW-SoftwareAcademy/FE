import { create } from "zustand";

// 서버 작가의 팔로우 여부를 이 앱 실행 동안 덮어쓴다
// 목록·프로필·검색 캐시마다 following 이 따로 있어서, 누른 결과를 한곳에 두고 모든 화면이 같이 본다
interface FollowStateState {
  overrides: Record<string, boolean>;
  setFollowing: (artistId: string, following: boolean | undefined) => void;
}

export const useFollowStateStore = create<FollowStateState>()((set) => ({
  overrides: {},
  setFollowing: (artistId, following) =>
    set((state) => {
      const overrides = { ...state.overrides };
      if (following === undefined) delete overrides[artistId];
      else overrides[artistId] = following;

      return { overrides };
    }),
}));
