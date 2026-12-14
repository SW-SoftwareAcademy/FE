import { useMutation } from "@tanstack/react-query";
import { GOODS_TYPE_CODE } from "@/features/artist/api/artistMapper";
import { CUSTOM_ARTWORK_ID } from "@/features/proposal/constants";
import type { PriceRange, SendProposalRequest } from "@/features/proposal/types";
import { sendGoodsProposal } from "@/shared/api/generated/goods-proposal/goods-proposal";
import type {
  GoodsProposalRequest,
  GoodsProposalRequestPriceRange,
} from "@/shared/api/generated/model";
import { invalidateApi } from "@/shared/api/queryClient";
import { toServerId } from "@/shared/api/serverId";

const PRICE_RANGE_CODE: Record<PriceRange, GoodsProposalRequestPriceRange> = {
  under5: "UNDER_5",
  from5to15: "FROM_5_TO_15",
  over15: "OVER_15",
};

// 게시물을 고르면 referencePostId, 직접 입력이면 referenceText (비었으면 둘 다 없이)
export const toProposalBody = ({
  goodsType,
  artworkId,
  referenceText,
  message,
  priceRange,
}: SendProposalRequest): GoodsProposalRequest => {
  const custom = artworkId === CUSTOM_ARTWORK_ID;
  const text = custom ? referenceText?.trim() : undefined;

  return {
    goodsType: GOODS_TYPE_CODE[goodsType],
    referencePostId: !artworkId || custom ? undefined : toServerId(artworkId),
    referenceText: text || undefined,
    message: message.trim(),
    priceRange: priceRange && PRICE_RANGE_CODE[priceRange],
  };
};

export default function useSendProposalMutation() {
  return useMutation({
    mutationFn: (request: SendProposalRequest) =>
      sendGoodsProposal(toServerId(request.artistId) ?? 0, toProposalBody(request)),
    onSuccess: () => invalidateApi("/api/v1/members/me/proposals"),
  });
}
