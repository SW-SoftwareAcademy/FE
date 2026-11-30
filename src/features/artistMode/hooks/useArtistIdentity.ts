import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import useArtistHomeQuery from "@/features/artistHome/hooks/useArtistHomeQuery";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useT } from "@/shared/i18n";

export default function useArtistIdentity() {
  const t = useT();
  const user = useSessionStore((state) => state.user);
  const { status, form } = useArtistApplyStore();
  const approved = status === "approved";
  // 승인된 작가만 작가 홈 할 일을 조회할 수 있다
  const { data } = useArtistHomeQuery(approved);
  const artistName =
    user?.role === "artist" ? user.nickname : (form?.artistName ?? user?.nickname ?? t("작가"));
  const todoCount = data?.todoCount ?? 0;

  return { approved, artistName, todoCount };
}
