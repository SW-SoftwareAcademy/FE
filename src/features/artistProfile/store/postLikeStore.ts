import { create } from "zustand";

export interface PostLikeState {
  liked: boolean;
  likeCount: number;
}

// 게시물 좋아요를 이 앱 실행 동안 덮어쓴다
// 같은 게시물이 소식 피드·작가 게시물·게시물 상세 캐시에 따로 있어 누른 결과를 한곳에 둔다
interface PostLikeStore {
  overrides: Record<string, PostLikeState>;
  setLike: (postId: string, state: PostLikeState | undefined) => void;
}

export const usePostLikeStore = create<PostLikeStore>()((set) => ({
  overrides: {},
  setLike: (postId, state) =>
    set((prev) => {
      const overrides = { ...prev.overrides };
      if (state === undefined) delete overrides[postId];
      else overrides[postId] = state;

      return { overrides };
    }),
}));
