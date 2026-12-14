import usePostDetailQuery from "@/features/artistProfile/hooks/usePostDetailQuery";
import { artworkLabel } from "@/features/proposal/lib/artworkLabel";
import type { ReceivedProposal } from "@/features/studio/types";

// 제안의 '작품' 값: 팬이 직접 적은 글(referenceText)이 있으면 그것,
// 게시물을 골랐으면(referencePostId) 그 게시물의 실제 내용 요약
export default function useProposalArtwork(proposal: ReceivedProposal) {
  const postId = proposal.artworkTitle ? "" : (proposal.referencePostId ?? "");
  const { data } = usePostDetailQuery(postId);

  if (proposal.artworkTitle || !data) {
    return { title: proposal.artworkTitle, original: proposal.artworkTitleOriginal };
  }

  const original = data.post.contentOriginal;
  return {
    title: artworkLabel(data.post.content),
    original: original ? artworkLabel(original) : undefined,
  };
}
