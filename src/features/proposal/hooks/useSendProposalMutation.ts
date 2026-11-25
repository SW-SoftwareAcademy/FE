import { useMutation } from "@tanstack/react-query";
import { GOODS_TYPE_CODE } from "@/features/artist/api/artistMapper";
import { CUSTOM_ARTWORK_ID } from "@/features/proposal/constants";
import type { PriceRange, SendProposalRequest } from "@/features/proposal/types";
import { sendGoodsProposal } from "@/shared/api/generated/goods-proposal/goods-proposal";
import type { GoodsProposalRequestPriceRange } from "@/shared/api/generated/model";
import { invalidateApi } from "@/shared/api/queryClient";
import { toServerId } from "@/shared/api/serverId";

const PRICE_RANGE_CODE: Record<PriceRange, GoodsProposalRequestPriceRange> = {
  under5: "UNDER_5",
  from5to15: "FROM_5_TO_15",
  over15: "OVER_15",
};

export default function useSendProposalMutation() {
  return useMutation({
    mutationFn: ({ artistId, goodsType, artworkId, message, priceRange }: SendProposalRequest) =>
      sendGoodsProposal(toServerId(artistId) ?? 0, {
        goodsType: GOODS_TYPE_CODE[goodsType],
        // 작품을 고르지 않았거나 직접 입력이면 참고 게시물 없이 보낸다
        // (직접 입력은 작품 설명 입력칸이 아직 없다)
        referencePostId:
          !artworkId || artworkId === CUSTOM_ARTWORK_ID ? undefined : toServerId(artworkId),
        message: message.trim(),
        priceRange: priceRange && PRICE_RANGE_CODE[priceRange],
      }),
    onSuccess: () => invalidateApi("/api/v1/members/me/proposals"),
  });
}
