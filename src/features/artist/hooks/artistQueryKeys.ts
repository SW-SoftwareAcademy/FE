import type { ArtistListParams } from "@/features/artist/types";

export const artistQueryKeys = {
  all: ["artists"] as const,
  list: (params: ArtistListParams) => ["artists", "list", params] as const,
  upcoming: ["artists", "upcoming"] as const,
  suggested: (limit: number) => ["artists", "suggested", limit] as const,
  search: (keyword: string) => ["artists", "search", keyword] as const,
};
