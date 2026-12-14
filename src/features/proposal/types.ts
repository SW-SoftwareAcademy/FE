import type { GoodsType } from "@/features/artist/types";
import type { ImageAsset } from "@/shared/types/image";

export type PriceRange = "under5" | "from5to15" | "over15";

export interface ProposalArtwork {
  // 작가 게시물 id (referencePostId 로 보낸다)
  id: string;
  // 게시물 첫 사진 (없으면 내용 요약을 칸에 보여 준다)
  image?: ImageAsset;
  // 게시물 내용 요약
  label: string;
}

export interface SendProposalRequest {
  artistId: string;
  goodsType: GoodsType;
  artworkId?: string;
  // 직접 입력한 작품 (artworkId 가 직접 입력일 때)
  referenceText?: string;
  message: string;
  priceRange?: PriceRange;
}
