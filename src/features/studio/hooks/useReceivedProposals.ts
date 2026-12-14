import { useMemo } from "react";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { monthDayLabel, toGoodsType } from "@/features/artistMode/lib/serverMap";
import { PRICE_RANGE_LABEL } from "@/features/proposal/constants";
import type { PriceRange } from "@/features/proposal/types";
import type { ProposalBoxStatus, ReceivedProposal, RejectReason } from "@/features/studio/types";
import {
  getReceivedProposal,
  useDeclineProposal,
  useGetReceivedProposal,
  useGetReceivedProposals,
  useGetReceivedProposalsInfinite,
} from "@/shared/api/generated/artist-goods-proposal/artist-goods-proposal";
import type { ArtistGoodsProposalItem } from "@/shared/api/generated/model/artistGoodsProposalItem";
import type { GetReceivedProposalsBucket } from "@/shared/api/generated/model/getReceivedProposalsBucket";
import type { GoodsProposalDeclineRequestDeclineReason } from "@/shared/api/generated/model/goodsProposalDeclineRequestDeclineReason";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { originalOf, translated } from "@/shared/lib/translation";

export const PROPOSAL_BUCKET: Record<ProposalBoxStatus, GetReceivedProposalsBucket> = {
  new: "NEW",
  accepted: "ACCEPTED",
  rejected: "DECLINED",
};

const PRICE_RANGE: Record<string, PriceRange> = {
  UNDER_5: "under5",
  FROM_5_TO_15: "from5to15",
  OVER_15: "over15",
};

const REJECT_REASON: Record<RejectReason, GoodsProposalDeclineRequestDeclineReason> = {
  schedule: "SCHEDULE",
  similar: "SIMILAR_GOODS",
  artwork: "UNSUITABLE_WORK",
  etc: "OTHER",
};

const toBoxStatus = (status?: string): ProposalBoxStatus => {
  if (status === "DECLINED") return "rejected";
  if (status === "OPENED_AS_SURVEY" || status === "OPENED_AS_PROJECT") return "accepted";
  return "new";
};

export const toReceivedProposal = (item: ArtistGoodsProposalItem): ReceivedProposal => {
  const priceRange = item.priceRange ? PRICE_RANGE[item.priceRange] : undefined;
  const country = item.proposer?.countryCode as CountryCode | undefined;

  return {
    id: String(item.proposalId),
    fanNickname: item.proposer?.nickname ?? "",
    countryLabel: country ? (COUNTRY_LABEL[country] ?? country) : "",
    receivedAt: monthDayLabel(item.createdAt),
    goodsType: toGoodsType(item.goodsType),
    artworkTitle: translated(item.translation, "referenceText", item.referenceText) ?? "",
    artworkTitleOriginal: originalOf(item.translation, "referenceText", item.referenceText),
    referencePostId: item.referencePostId ? String(item.referencePostId) : undefined,
    image: resolveFileUrl(item.thumbnailUrl) ?? "",
    priceLabel: priceRange ? PRICE_RANGE_LABEL[priceRange] : "",
    message: translated(item.translation, "message", item.message) ?? "",
    messageOriginal: originalOf(item.translation, "message", item.message),
    status: toBoxStatus(item.status),
    surveyId: item.surveyId ? String(item.surveyId) : undefined,
  };
};

// 건의소 탭: 분류별 목록 + 탭 건수
export function useReceivedProposalsInfinite(status: ProposalBoxStatus) {
  const query = useGetReceivedProposalsInfinite(
    { bucket: PROPOSAL_BUCKET[status] },
    { query: { ...pageInfiniteOptions, staleTime: STALE_TIME.short } },
  );
  const pages = query.data?.pages;
  const proposals = useMemo(() => flattenPages(pages).map(toReceivedProposal), [pages]);
  const counts = pages?.[0]?.counts;

  return {
    ...query,
    proposals,
    counts: {
      new: counts?.new ?? 0,
      accepted: counts?.accepted ?? 0,
      rejected: counts?.declined ?? 0,
    } satisfies Record<ProposalBoxStatus, number>,
  };
}

// 제안 상세 (반려·수요조사 열기에 쓰는 version 포함)
export function useReceivedProposal(proposalId?: string) {
  const id = Number(proposalId);
  return useGetReceivedProposal(id, undefined, {
    query: {
      enabled: Number.isInteger(id) && id > 0,
      // 상세는 작품 대표 이미지를 referenceImageUrl 로 준다 (없으면 목록 썸네일)
      select: (detail) => ({
        proposal: toReceivedProposal({
          ...detail,
          thumbnailUrl: detail.referenceImageUrl ?? detail.thumbnailUrl,
        }),
        version: detail.version ?? 0,
        allowedActions: detail.allowedActions ?? [],
      }),
    },
  });
}

// 홈·탭 뱃지: 새 제안 건수와 굿즈 종류별 요약 (요약은 첫 페이지 기준)
export function useNewProposalSummary(enabled = true) {
  const { data } = useGetReceivedProposals(
    { bucket: "NEW", size: 50 },
    { query: { enabled, staleTime: STALE_TIME.short } },
  );

  return useMemo(() => {
    const counts = new Map<string, number>();
    data?.content?.forEach((item) => {
      const label = GOODS_TYPE_LABEL[toGoodsType(item.goodsType)];
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    const breakdown = [...counts.entries()]
      .map(([label, count]) => `${label} ${count}`)
      .join(" · ");
    return { count: data?.counts?.new ?? 0, breakdown };
  }, [data]);
}

// 반려: 최신 상세의 version 을 받아 함께 보낸다
export function useRejectProposal() {
  return useDeclineProposal({
    mutation: {
      onSuccess: () =>
        invalidateApi("/api/v1/artists/me/proposals", "/api/v1/artists/me/dashboard"),
    },
  });
}

export const rejectRequest = async (proposalId: string, reason?: RejectReason) => {
  const id = Number(proposalId);
  const detail = await getReceivedProposal(id);
  return {
    proposalId: id,
    data: {
      expectedVersion: detail.version ?? 0,
      declineReason: reason ? REJECT_REASON[reason] : undefined,
    },
  };
};
