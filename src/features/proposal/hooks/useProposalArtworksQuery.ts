import useArtistPostsQuery from "@/features/artistProfile/hooks/useArtistPostsQuery";
import { toProposalArtworks } from "@/features/proposal/lib/artworkLabel";

// 빈 게시물이 섞여 있어도 4개를 채우도록 넉넉히 받는다
const POST_PAGE_SIZE = 12;

// 굿즈 제안의 작품 고르기: 작가의 실제 게시물 (사진·내용 요약)
export default function useProposalArtworksQuery(artistId: string) {
  const query = useArtistPostsQuery(artistId, true, POST_PAGE_SIZE);

  return { ...query, data: toProposalArtworks(query.data ?? []) };
}
