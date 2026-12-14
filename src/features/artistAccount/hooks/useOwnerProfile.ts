import { useMutation } from "@tanstack/react-query";
import type { ArtistGenre } from "@/features/artist/types";
import type { OwnerProfile } from "@/features/artistAccount/types";
import useArtistDetailQuery from "@/features/artistProfile/hooks/useArtistDetailQuery";
import { useGetArtistDashboard } from "@/shared/api/generated/artist-dashboard/artist-dashboard";
import { updateMyArtistProfile, useGetArtist } from "@/shared/api/generated/artist/artist";
import { useGetMe } from "@/shared/api/generated/member/member";
import type { ArtistProfileResponse } from "@/shared/api/generated/model/artistProfileResponse";
import type { ArtistProfileUpdateRequest } from "@/shared/api/generated/model/artistProfileUpdateRequest";
import type { ArtistProfileUpdateRequestChannelChanges as ChannelChanges } from "@/shared/api/generated/model/artistProfileUpdateRequestChannelChanges";
import type { ArtistProfileUpdateRequestChannelUrl as ChannelUrl } from "@/shared/api/generated/model/artistProfileUpdateRequestChannelUrl";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";
import { isLocalUri, uploadImage } from "@/shared/api/upload";

type ServerGenre = NonNullable<ArtistProfileUpdateRequest["genres"]>[number];

const GENRE_TO_SERVER: Record<ArtistGenre, ServerGenre> = {
  illustration: "ILLUSTRATION",
  webtoon: "WEBTOON",
  character: "CHARACTER",
  tradition: "KOREAN_TRADITIONAL",
  kpop: "KPOP",
};

const toGenre = (value: string) =>
  (Object.keys(GENRE_TO_SERVER) as ArtistGenre[]).find((key) => GENRE_TO_SERVER[key] === value);

const KAKAO_CHANNEL = /open\.kakao\.com/;

// 연락 채널 종류 이름 (작가 메뉴·연락 채널 화면·내 계정이 같은 channelUrl 을 쓴다)
export const channelKindLabel = (url: string) =>
  url ? (KAKAO_CHANNEL.test(url) ? "카카오톡 오픈채팅" : "디스코드") : undefined;

const toOwner = (artist: ArtistProfileResponse): OwnerProfile => ({
  name: artist.name ?? "",
  romanizedName: artist.romanizedName ?? "",
  introduction: artist.introduction ?? "",
  worldview: artist.worldview ?? "",
  characters: (artist.characters ?? []).map((character) => ({
    title: character.name ?? "",
    description: character.description ?? "",
  })),
  genres: (artist.genres ?? []).map(toGenre).filter((genre) => genre !== undefined),
  channelUrl: artist.channels?.discord?.url ?? artist.channels?.kakaoOpenChat?.url ?? "",
  avatar: resolveFileUrl(artist.profileImageUrl) ?? "",
  cover: resolveFileUrl(artist.coverImageUrl) ?? "",
});

// 내 작가 ID: 로그인 회원(/members/me)의 artistId, 없으면 작가 홈 할 일 응답 값
export function useMyArtistId() {
  const { data: meArtistId } = useGetMe({
    query: { select: (me) => me.artistId, staleTime: STALE_TIME.long },
  });
  const { data } = useGetArtistDashboard(undefined, {
    query: { select: (dashboard) => dashboard.artistId, staleTime: STALE_TIME.long },
  });
  return meArtistId ?? data;
}

// 공개 프로필(화면 표시)과 편집용 원본·version — 둘 다 로그인 회원의 작가 ID 기준 서버 정보
export default function useOwnerProfile() {
  const artistId = useMyArtistId();
  const fan = useArtistDetailQuery(artistId ? String(artistId) : "");
  const detail = useGetArtist(artistId ?? 0, undefined, {
    query: {
      enabled: Boolean(artistId),
      staleTime: STALE_TIME.long,
      select: (artist) => ({ owner: toOwner(artist), version: artist.version ?? 0 }),
    },
  });

  return {
    isPending: !artistId || detail.isPending,
    artistId: artistId ? String(artistId) : "",
    profile: fan.data,
    owner: detail.data?.owner,
    version: detail.data?.version ?? 0,
  };
}

// 바뀐 항목만 보낸다 (활동명 변경은 관리자 심사 후 공개)
const toUpdateRequest = async (
  draft: OwnerProfile,
  owner: OwnerProfile,
  version: number,
): Promise<ArtistProfileUpdateRequest> => {
  const request: ArtistProfileUpdateRequest = { expectedVersion: version };
  const name = draft.name.trim();
  if (name !== owner.name) request.artistName = name;
  if (draft.romanizedName !== owner.romanizedName) request.romanizedName = draft.romanizedName;
  if (draft.introduction !== owner.introduction) request.introduction = draft.introduction;
  if (draft.worldview !== owner.worldview) request.worldview = draft.worldview;
  if (JSON.stringify(draft.characters) !== JSON.stringify(owner.characters)) {
    request.characters = draft.characters.map((character) => ({
      name: character.title,
      description: character.description,
    }));
  }
  if (JSON.stringify(draft.genres) !== JSON.stringify(owner.genres)) {
    request.genres = draft.genres.map((genre) => GENRE_TO_SERVER[genre]);
  }
  const channelUrl = draft.channelUrl.trim();
  if (channelUrl !== owner.channelUrl) {
    // 명세(Notion): 채널을 null 로 보내면 해제, 빼면 기존 채널 유지.
    // 화면은 채널 하나만 다루므로, 지우거나 다른 종류로 바꾸면 원래 채널만 null 로 해제한다
    // (Swagger 타입에는 null 이 없어 맞춰 넣는다)
    type ChannelKey = "discord" | "kakaoOpenChat";
    const keyOf = (url: string): ChannelKey =>
      KAKAO_CHANNEL.test(url) ? "kakaoOpenChat" : "discord";
    const channels: Partial<Record<ChannelKey, ChannelUrl | null>> = {};
    if (owner.channelUrl) channels[keyOf(owner.channelUrl)] = null;
    if (channelUrl) channels[keyOf(channelUrl)] = { url: channelUrl };
    request.channels = channels as ChannelChanges;
  }
  if (
    draft.avatar !== owner.avatar &&
    typeof draft.avatar === "string" &&
    isLocalUri(draft.avatar)
  ) {
    const uploaded = await uploadImage({ uri: draft.avatar }, "ARTIST_PROFILE_IMAGE");
    request.profileImageFileId = uploaded.fileId;
  }
  if (draft.cover !== owner.cover && typeof draft.cover === "string" && isLocalUri(draft.cover)) {
    const uploaded = await uploadImage({ uri: draft.cover }, "ARTIST_COVER_IMAGE");
    request.coverImageFileId = uploaded.fileId;
  }
  return request;
};

export function useSaveOwnerProfile() {
  return useMutation({
    mutationKey: ["updateMyArtistProfile"],
    mutationFn: async (input: { draft: OwnerProfile; owner: OwnerProfile; version: number }) =>
      updateMyArtistProfile(await toUpdateRequest(input.draft, input.owner, input.version)),
    onSuccess: () => invalidateApi("/api/v1/artists", "/api/v1/members/me"),
  });
}
