import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { type PostLikeState, usePostLikeStore } from "@/features/artistProfile/store/postLikeStore";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { likePost, unlikePost } from "@/shared/api/generated/artist-post/artist-post";
import { toServerId } from "@/shared/api/serverId";
import { useToastStore } from "@/shared/stores/toastStore";

const ARTIST_POSTS_PATH = /^\/api\/v1\/artists\/\d+\/posts$/;

interface LikeVariables {
  id: number;
  liked: boolean;
}

// 게시물 좋아요. 서버 게시물은 바로 반영하고 실패하면 되돌린다
// 작가 모드의 목 게시물(숫자 id 가 아님)은 화면 안에서만 토글한다
export default function usePostLike(postId: string | undefined, initial: PostLikeState) {
  const serverId = toServerId(postId);
  const queryClient = useQueryClient();
  const key = postId ?? "";
  const override = usePostLikeStore((state) => state.overrides[key]);
  const setLike = usePostLikeStore((state) => state.setLike);
  const [mockLiked, setMockLiked] = useState(initial.liked);

  const current: PostLikeState =
    serverId === undefined
      ? {
          liked: mockLiked,
          likeCount: initial.likeCount + (mockLiked && !initial.liked ? 1 : 0),
        }
      : (override ?? initial);

  const mutation = useMutation({
    mutationFn: ({ id, liked }: LikeVariables) => (liked ? likePost(id) : unlikePost(id)),
    onMutate: ({ liked }) => {
      const previous = usePostLikeStore.getState().overrides[key];
      setLike(key, {
        liked,
        likeCount: Math.max(0, current.likeCount + (liked ? 1 : -1)),
      });

      return { previous };
    },
    onError: (error, _variables, context) => {
      setLike(key, context?.previous);
      useToastStore
        .getState()
        .show(getApiErrorMessage(error, "좋아요를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요"));
    },
    onSuccess: (response) => {
      if (response?.liked !== undefined && response.likeCount !== undefined) {
        setLike(key, { liked: response.liked, likeCount: response.likeCount });
      }
    },
    // 소식 피드·게시물 상세·작가별 게시물 목록만 다시 불러온다
    onSettled: () =>
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          queryKey.some(
            (part) =>
              typeof part === "string" &&
              (part.startsWith("/api/v1/posts") || ARTIST_POSTS_PATH.test(part)),
          ),
      }),
  });

  return {
    ...current,
    toggle: () => {
      if (serverId === undefined) {
        setMockLiked((prev) => !prev);
        return;
      }
      if (!requireLogin("로그인하고 좋아요를 눌러요") || mutation.isPending) return;

      mutation.mutate({ id: serverId, liked: !current.liked });
    },
  };
}
