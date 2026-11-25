import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/shared/api/apiError";
import {
  getGetArtistQueryKey,
  updateFollowNotifications,
} from "@/shared/api/generated/artist/artist";
import type {
  ArtistFollowNotificationRequest,
  ArtistProfileResponse as ArtistProfileDto,
} from "@/shared/api/generated/model";
import { invalidateApi } from "@/shared/api/queryClient";
import { useToastStore } from "@/shared/stores/toastStore";

// 팔로우한 작가의 알림 (새 공동제작·제작 진행 소식). 바꾼 값만 보낸다
// 팔로우하지 않은 작가면 ARTIST409_01 (서버 문구를 토스트로 보여 준다)
export default function useFollowNotificationMutation(artistId: number | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ArtistFollowNotificationRequest) =>
      updateFollowNotifications(artistId ?? 0, request),
    onSuccess: (response) => {
      if (artistId === undefined) return;
      queryClient.setQueryData<ArtistProfileDto>(getGetArtistQueryKey(artistId), (profile) =>
        profile
          ? {
              ...profile,
              followNotification: {
                newProject: response?.newProject,
                productionUpdate: response?.productionUpdate,
              },
            }
          : profile,
      );
    },
    onError: (error) =>
      useToastStore
        .getState()
        .show(getApiErrorMessage(error, "알림 설정을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요")),
    onSettled: () => invalidateApi("/api/v1/members/me/followings"),
  });
}
