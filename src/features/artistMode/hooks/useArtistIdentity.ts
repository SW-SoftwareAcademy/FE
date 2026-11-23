import { ARTIST_HOME, countTodos } from "@/features/artistHome/api/artistHomeApi";
import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import { useNewProposalSummary } from "@/features/studio/store/proposalBoxStore";
import { useSessionStore } from "@/shared/stores/sessionStore";

export default function useArtistIdentity() {
  const user = useSessionStore((state) => state.user);
  const { status, form } = useArtistApplyStore();
  const newProposals = useNewProposalSummary();
  const approved = status === "approved";
  const artistName =
    user?.role === "artist" ? user.nickname : (form?.artistName ?? user?.nickname ?? "작가");
  const todoCount = countTodos({
    ...ARTIST_HOME,
    proposals: newProposals.count > 0 ? newProposals : undefined,
  });

  return { approved, artistName, todoCount };
}
