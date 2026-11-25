import { useMutation, useQueryClient } from "@tanstack/react-query";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import { useFollowStateStore } from "@/features/follow/store/followStateStore";
import { useFollowStore } from "@/features/follow/store/followStore";
import { getApiErrorMessage } from "@/shared/api/apiError";
import {
  followArtist,
  getGetArtistQueryKey,
  unfollowArtist,
} from "@/shared/api/generated/artist/artist";
import type { ArtistProfileResponse as ArtistProfileDto } from "@/shared/api/generated/model";
import { invalidateApi } from "@/shared/api/queryClient";
import { toServerId } from "@/shared/api/serverId";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

const FOLLOW_NOTIFICATION_DEFAULT = { newProject: true, productionUpdate: true };

interface FollowVariables {
  id: number;
  follow: boolean;
}

// artistId 가 서버 숫자 id 면 서버에 팔로우를 보내고, 목 데이터 id 면 기존 목 저장소를 쓴다
// (아직 목 데이터인 화면이 같은 버튼을 쓰기 때문)
export default function useFollow(artistId: string, serverFollowing?: boolean) {
  const serverId = toServerId(artistId);
  const queryClient = useQueryClient();
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const mockFollowing = useFollowStore((state) => state.followingIds.includes(artistId));
  const toggleMockFollow = useFollowStore((state) => state.toggleFollow);
  const override = useFollowStateStore((state) => state.overrides[artistId]);
  const setFollowing = useFollowStateStore((state) => state.setFollowing);

  const following = serverId === undefined ? mockFollowing : (override ?? serverFollowing ?? false);

  const mutation = useMutation({
    mutationFn: ({ id, follow }: FollowVariables) =>
      follow ? followArtist(id) : unfollowArtist(id),
    onMutate: async ({ id, follow }) => {
      const previousOverride = useFollowStateStore.getState().overrides[artistId];
      setFollowing(artistId, follow);

      // 프로필 팔로워 수도 바로 바꾼다
      const profileKey = getGetArtistQueryKey(id);
      await queryClient.cancelQueries({ queryKey: profileKey });
      const previousProfile = queryClient.getQueryData<ArtistProfileDto>(profileKey);
      if (previousProfile) {
        queryClient.setQueryData<ArtistProfileDto>(profileKey, {
          ...previousProfile,
          following: follow,
          followerCount: Math.max(0, (previousProfile.followerCount ?? 0) + (follow ? 1 : -1)),
          // 팔로우하면 두 알림이 켜진 채로 시작하고, 언팔로우하면 작가별 알림 설정이 지워진다
          followNotification: follow ? FOLLOW_NOTIFICATION_DEFAULT : undefined,
        });
      }

      return { previousOverride, previousProfile };
    },
    onError: (error, { id }, context) => {
      setFollowing(artistId, context?.previousOverride);
      if (context?.previousProfile) {
        queryClient.setQueryData(getGetArtistQueryKey(id), context.previousProfile);
      }
      useToastStore
        .getState()
        .show(getApiErrorMessage(error, "팔로우를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요"));
    },
    onSuccess: (response, { id }) => {
      if (response?.following !== undefined) setFollowing(artistId, response.following);

      // 응답의 팔로워 수로 프로필을 맞춘다
      queryClient.setQueryData<ArtistProfileDto>(getGetArtistQueryKey(id), (profile) =>
        profile
          ? {
              ...profile,
              following: response?.following ?? profile.following,
              followerCount: response?.followerCount ?? profile.followerCount,
            }
          : profile,
      );
    },
    onSettled: (_data, _error, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetArtistQueryKey(id) }),
        // 작가 목록 (검색·추천·곧 출항 포함)
        queryClient.invalidateQueries({ queryKey: ["/api/v1/artists"] }),
        queryClient.invalidateQueries({ queryKey: ["infinite", "/api/v1/artists"] }),
        invalidateApi("/api/v1/members/me/followings", "/api/v1/posts/feed", "/api/v1/rankings"),
      ]),
  });

  return {
    isFollowing: isLoggedIn && following,
    toggle: () => {
      if (!requireLogin("로그인하고 작가를 팔로우해요")) return false;
      if (serverId === undefined) {
        toggleMockFollow(artistId);
        return true;
      }
      if (mutation.isPending) return false;

      mutation.mutate({ id: serverId, follow: !following });
      return true;
    },
  };
}
