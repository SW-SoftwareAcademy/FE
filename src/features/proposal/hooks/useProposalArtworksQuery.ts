import { useQuery } from "@tanstack/react-query";
import { getProposalArtworks } from "@/features/proposal/api/proposalApi";

export default function useProposalArtworksQuery(artistId: string) {
  return useQuery({
    queryKey: ["proposal", "artworks", artistId],
    queryFn: () => getProposalArtworks(artistId),
    enabled: artistId.length > 0,
  });
}
