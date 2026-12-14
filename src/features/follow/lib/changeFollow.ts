import { useFollowStateStore } from "@/features/follow/store/followStateStore";
import {
  followArtist,
  getGetArtistQueryKey,
  unfollowArtist,
} from "@/shared/api/generated/artist/artist";
import type {
  ArtistFollowResponse,
  ArtistProfileResponse as ArtistProfileDto,
  ArtistUnfollowResponse,
} from "@/shared/api/generated/model";
import { invalidateApi, queryClient } from "@/shared/api/queryClient";

const FOLLOW_NOTIFICATION_DEFAULT = { newProject: true, productionUpdate: true };

// 팔로우 여부·팔로워 수가 나오는 화면들의 캐시
// (프로필·작가 목록·검색·추천·곧 출항, 랭킹, 팔로잉 목록·내 정보 요약, 피드)
export const invalidateFollowRelated = () =>
  Promise.all([
    invalidateApi(
      "/api/v1/artists",
      "/api/v1/rankings",
      "/api/v1/members/me/followings",
      "/api/v1/posts/feed",
    ),
    // 내 정보 요약의 팔로잉 수 (주소·설정 같은 다른 /members/me/* 는 그대로 둔다)
    queryClient.invalidateQueries({ queryKey: ["/api/v1/members/me"], exact: true }),
  ]);

// 팔로우(true)·언팔로우(false)를 서버에 보내고 모든 화면이 같은 상태를 보게 한다
// 화면이 사라진 뒤(토스트 '되돌리기' 등)에도 끝까지 처리되도록 컴포넌트 밖 함수로 둔다
// 먼저 바꿔 보여 주고(낙관 갱신) 실패하면 되돌린 뒤 오류를 다시 던진다
export async function changeFollow(
  artistId: number,
  follow: boolean,
): Promise<ArtistFollowResponse | ArtistUnfollowResponse | undefined> {
  const key = String(artistId);
  const { setFollowing } = useFollowStateStore.getState();
  const previousOverride = useFollowStateStore.getState().overrides[key];
  setFollowing(key, follow);

  // 프로필 팔로워 수도 바로 바꾼다
  const profileKey = getGetArtistQueryKey(artistId);
  await queryClient.cancelQueries({ queryKey: profileKey });
  const previousProfile = queryClient.getQueryData<ArtistProfileDto>(profileKey);
  if (previousProfile && previousProfile.following !== follow) {
    queryClient.setQueryData<ArtistProfileDto>(profileKey, {
      ...previousProfile,
      following: follow,
      followerCount: Math.max(0, (previousProfile.followerCount ?? 0) + (follow ? 1 : -1)),
      // 팔로우하면 두 알림이 켜진 채로 시작하고, 언팔로우하면 작가별 알림 설정이 지워진다
      followNotification: follow ? FOLLOW_NOTIFICATION_DEFAULT : undefined,
    });
  }

  try {
    const response = await (follow ? followArtist(artistId) : unfollowArtist(artistId));
    if (response?.following !== undefined) setFollowing(key, response.following);

    // 응답의 팔로워 수로 프로필을 맞춘다
    queryClient.setQueryData<ArtistProfileDto>(profileKey, (profile) =>
      profile
        ? {
            ...profile,
            following: response?.following ?? profile.following,
            followerCount: response?.followerCount ?? profile.followerCount,
          }
        : profile,
    );

    return response;
  } catch (error) {
    setFollowing(key, previousOverride);
    if (previousProfile) queryClient.setQueryData(profileKey, previousProfile);
    throw error;
  } finally {
    void invalidateFollowRelated();
  }
}
