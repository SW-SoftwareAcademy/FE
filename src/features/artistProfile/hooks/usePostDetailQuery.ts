import { toArtistPost } from "@/features/artistProfile/api/artistProfileMapper";
import { toLinkedItem } from "@/features/news/api/newsMapper";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { useGetPost } from "@/shared/api/generated/artist-post/artist-post";
import { toServerId } from "@/shared/api/serverId";

// 게시물 상세 (로그인 없이 볼 수 있다)
export default function usePostDetailQuery(postId: string) {
  const serverId = toServerId(postId);

  return useGetPost(serverId ?? 0, undefined, {
    query: {
      enabled: serverId !== undefined,
      select: (post) => ({
        post: toArtistPost(post),
        artist: {
          id: String(post.artist?.artistId ?? ""),
          name: post.artist?.name ?? "",
          avatar: resolveFileUrl(post.artist?.profileImageUrl) ?? "",
        },
        // 게시물에 연결된 수요조사·공동제작 (피드 카드와 같은 모양)
        linked: toLinkedItem(post.link),
      }),
    },
  });
}
