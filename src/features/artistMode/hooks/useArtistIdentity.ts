import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import useArtistHomeQuery from "@/features/artistHome/hooks/useArtistHomeQuery";
import { useGetArtist } from "@/shared/api/generated/artist/artist";
import { useGetMe } from "@/shared/api/generated/member/member";
import { STALE_TIME } from "@/shared/api/queryClient";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useT } from "@/shared/i18n";

// 작가 카드 이름: /members/me.artistId 의 작가 프로필 name (팬 닉네임으로 대신하지 않는다, QA #310)
export const pickArtistName = (input: {
  profileName?: string;
  appliedName?: string;
  role?: "fan" | "artist";
  sessionName?: string;
}) =>
  input.profileName?.trim() ||
  input.appliedName?.trim() ||
  // 작가로 가입한 계정의 세션 이름은 활동명이다
  (input.role === "artist" ? input.sessionName?.trim() : undefined) ||
  undefined;

export default function useArtistIdentity() {
  const t = useT();
  const user = useSessionStore((state) => state.user);
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const { status, form } = useArtistApplyStore();
  const approved = status === "approved";
  // 승인된 작가만 작가 홈 할 일을 조회할 수 있다
  const { data } = useArtistHomeQuery(approved);
  const { data: artistId } = useGetMe({
    query: { enabled: isLoggedIn, select: (me) => me.artistId, staleTime: STALE_TIME.long },
  });
  const { data: profileName } = useGetArtist(artistId ?? 0, undefined, {
    query: {
      enabled: approved && Boolean(artistId),
      staleTime: STALE_TIME.long,
      select: (artist) => artist.name,
    },
  });
  const artistName =
    pickArtistName({
      profileName,
      appliedName: form?.artistName,
      role: user?.role,
      sessionName: user?.nickname,
    }) ?? t("작가");
  const todoCount = data?.todoCount ?? 0;

  return { approved, artistName, todoCount };
}
