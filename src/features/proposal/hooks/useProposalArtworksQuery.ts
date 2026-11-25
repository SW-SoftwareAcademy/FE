import useArtistPostsQuery from "@/features/artistProfile/hooks/useArtistPostsQuery";
import type { ProposalArtwork } from "@/features/proposal/types";

const ARTWORK_LIMIT = 4;
// 사진 없는 글 게시물이 섞여 있어도 4장을 채우도록 넉넉히 받는다
const POST_PAGE_SIZE = 12;

// 굿즈 제안의 작품 고르기: 작가 게시물 중 사진이 있는 최근 게시물
export default function useProposalArtworksQuery(artistId: string) {
  const query = useArtistPostsQuery(artistId, true, POST_PAGE_SIZE);

  const artworks: ProposalArtwork[] = (query.data ?? [])
    .filter((post) => post.images.length > 0)
    .slice(0, ARTWORK_LIMIT)
    .map((post) => ({ id: post.id, image: post.images[0] }));

  return { ...query, data: artworks };
}
