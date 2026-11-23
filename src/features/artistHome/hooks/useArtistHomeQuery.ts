import { useQuery } from "@tanstack/react-query";
import { type ArtistHomeMock, getArtistHome } from "@/features/artistHome/api/artistHomeApi";

export default function useArtistHomeQuery(mock: ArtistHomeMock = "default") {
  return useQuery({ queryKey: ["artistHome", mock], queryFn: () => getArtistHome(mock) });
}
