import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import { ARTIST_TODO_COUNT } from "@/features/artistMode/constants";
import { useSessionStore } from "@/shared/stores/sessionStore";

export default function useArtistIdentity() {
  const user = useSessionStore((state) => state.user);
  const { status, form } = useArtistApplyStore();
  const approved = status === "approved";
  const artistName =
    user?.role === "artist" ? user.nickname : (form?.artistName ?? user?.nickname ?? "작가");

  return { approved, artistName, todoCount: ARTIST_TODO_COUNT };
}
