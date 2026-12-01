import { useGetMyFollowingsInfinite } from "@/shared/api/generated/member/member";
import type { FollowedArtistResponse } from "@/shared/api/generated/model";
import { isForbidden } from "@/shared/api/apiError";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import {
  DEFAULT_PAGE_SIZE,
  flattenPages,
  pageInfiniteOptions,
  totalCountOf,
} from "@/shared/api/pagination";

export interface FollowingArtist {
  artistId: number;
  name: string;
  verified: boolean;
  avatarUrl?: string;
  activeShipCount: number;
  alertOn: boolean;
  hasNewPost: boolean;
}

const toFollowingArtist = (item: FollowedArtistResponse): FollowingArtist => ({
  artistId: item.artistId ?? 0,
  name: item.name ?? "",
  verified: item.verified ?? false,
  avatarUrl: resolveFileUrl(item.profileImageUrl),
  activeShipCount: item.activeProjectCount ?? 0,
  alertOn: item.notificationEnabled ?? true,
  hasNewPost: item.hasNewPost ?? false,
});

// 내 팔로잉 작가 (무한 스크롤)
export default function useMyFollowings() {
  const query = useGetMyFollowingsInfinite(
    { size: DEFAULT_PAGE_SIZE },
    {
      query: {
        ...pageInfiniteOptions,
        select: (data) => ({
          artists: flattenPages(data.pages).map(toFollowingArtist),
          total: totalCountOf(data.pages),
        }),
      },
    },
  );
  // 작가 계정은 서버가 403 → 팔로우한 작가 없음으로 보여 준다
  if (isForbidden(query.error)) {
    return { ...query, isError: false, data: { artists: [], total: 0 } };
  }
  return query;
}
