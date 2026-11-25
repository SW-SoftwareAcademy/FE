import type { GoodsType } from "@/features/artist/types";
import type { ImageAsset } from "@/shared/types/image";

export type PriceRange = "under5" | "from5to15" | "over15";

export interface ProposalArtwork {
  id: string;
  image: ImageAsset;
}

export interface SendProposalRequest {
  artistId: string;
  goodsType: GoodsType;
  artworkId?: string;
  message: string;
  priceRange?: PriceRange;
}
