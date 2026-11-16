import { useQuery } from "@tanstack/react-query";
import { getArtistPost } from "@/features/artistProfile/api/artistProfileApi";

export default function useArtistPostQuery(postId: string) {
  return useQuery({
    queryKey: ["artistPost", postId],
    queryFn: () => getArtistPost(postId),
    enabled: postId.length > 0,
  });
}
