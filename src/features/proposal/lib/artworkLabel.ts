import type { ArtistPost } from "@/features/artistProfile/types";
import type { ProposalArtwork } from "@/features/proposal/types";

const LABEL_MAX = 30;
export const ARTWORK_LIMIT = 4;

// 작품 이름 대신 쓰는 게시물 내용 요약: 첫 줄, 길면 말줄임
export const artworkLabel = (content?: string, max = LABEL_MAX) => {
  const line =
    content
      ?.split("\n")
      .map((text) => text.trim())
      .find(Boolean) ?? "";

  return line.length > max ? `${line.slice(0, max).trimEnd()}…` : line;
};

// 굿즈 제안의 작품 선택지: 작가의 최근 게시물 (사진 또는 내용이 있는 것)
export const toProposalArtworks = (posts: ArtistPost[]): ProposalArtwork[] =>
  posts
    .map((post) => ({ id: post.id, image: post.images[0], label: artworkLabel(post.content) }))
    .filter((artwork) => artwork.image || artwork.label)
    .slice(0, ARTWORK_LIMIT);
