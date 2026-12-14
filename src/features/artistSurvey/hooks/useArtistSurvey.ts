import { useMutation } from "@tanstack/react-query";
import { useMemo } from "react";
import { GOODS_TO_SERVER, toKnownGoodsType } from "@/features/artistMode/lib/serverMap";
import type { SurveyFormDraft } from "@/features/artistSurvey/lib/surveyForm";
import type {
  ArtistSurvey,
  ArtistSurveyStatus,
  SurveyCountry,
  SurveyRespondent,
} from "@/features/artistSurvey/types";
import {
  useCloseSurveyEarly,
  useGetMySurvey,
  useGetMySurveyRespondentsInfinite,
} from "@/shared/api/generated/artist-survey/artist-survey";
import type { SurveyDetail } from "@/shared/api/generated/model/surveyDetail";
import type { SurveyStudioDetail } from "@/shared/api/generated/model/surveyStudioDetail";
import { createSurvey, useCancelSurvey, useGetSurvey } from "@/shared/api/generated/survey/survey";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { flattenPages, pageInfiniteOptions, totalCountOf } from "@/shared/api/pagination";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";
import { uploadImages } from "@/shared/api/upload";

const toSurveyId = (surveyId?: string) => {
  const id = Number(surveyId);
  return Number.isInteger(id) && id > 0 ? id : 0;
};

const toStatus = (status?: string, closed?: boolean): ArtistSurveyStatus => {
  if (status === "CANCELLED") return "cancelled";
  if (status === "OPENED_AS_PROJECT") return "converted";
  return closed ? "closed" : "open";
};

// 관리 상세(집계·version)에는 제목·사진·단가가 없어 공개 상세와 합친다
const toArtistSurvey = (mine: SurveyStudioDetail, detail?: SurveyDetail): ArtistSurvey => ({
  id: String(mine.surveyId),
  title: detail?.title ?? "",
  image: resolveFileUrl(detail?.imageUrls?.[0]) ?? "",
  imageFiles: (mine.images ?? detail?.images ?? []).flatMap((image) => {
    const uri = resolveFileUrl(image.url);
    return uri && image.fileId ? [{ uri, fileId: image.fileId }] : [];
  }),
  // 모르는 굿즈 종류면 비워 두어 공동제작 등록에서 작가가 다시 고르게 한다
  goodsType: toKnownGoodsType(detail?.goodsType),
  tiers: (detail?.priceTiers ?? []).map((tier) => ({
    minQuantity: tier.minQuantity ?? 0,
    price: tier.unitPrice ?? 0,
  })),
  targetAmount: mine.goalAmount ?? 0,
  maxPerPerson: detail?.spec?.maxQuantityPerPerson ?? 0,
  deadline: mine.deadline ?? detail?.deadline ?? "",
  createdAt: "",
  status: toStatus(mine.status, mine.closed),
  responses: (mine.countryResponses ?? []).map((item) => ({
    country: (item.countryCode ?? "") as SurveyCountry,
    people: item.respondentCount ?? 0,
    quantity: item.quantity ?? 0,
    shippingSupported: item.shippingSupported,
  })),
  version: mine.version ?? 0,
  allowedActions: mine.allowedActions ?? [],
  suggestedAmount: mine.suggestedProjectAmount ?? undefined,
});

// 내 수요조사 관리·결과
export default function useArtistSurvey(surveyId?: string) {
  const id = toSurveyId(surveyId);
  const mine = useGetMySurvey(id, { query: { enabled: id > 0, staleTime: STALE_TIME.short } });
  const detail = useGetSurvey(id, undefined, { query: { enabled: id > 0 } });
  const data = useMemo(
    () => (mine.data ? toArtistSurvey(mine.data, detail.data) : undefined),
    [mine.data, detail.data],
  );

  return {
    data,
    isPending: id > 0 && (mine.isPending || detail.isPending),
    isError: mine.isError,
    error: mine.error,
    refetch: () => Promise.all([mine.refetch(), detail.refetch()]),
  };
}

// 응답한 팬 목록
export function useSurveyRespondents(surveyId?: string) {
  const id = toSurveyId(surveyId);
  const query = useGetMySurveyRespondentsInfinite(id, undefined, {
    query: { ...pageInfiniteOptions, enabled: id > 0 },
  });
  const pages = query.data?.pages;
  const respondents = useMemo(
    () =>
      flattenPages(pages).map((item, index): SurveyRespondent => ({
        id: `${item.memberId ?? "member"}-${index}`,
        nickname: item.nickname ?? "",
        country: (item.countryCode ?? "") as SurveyCountry,
        quantity: item.quantity ?? 0,
      })),
    [pages],
  );

  return { ...query, respondents, totalCount: totalCountOf(pages) };
}

// 진행하지 않기 (마감 후)
export function useCancelArtistSurvey() {
  return useCancelSurvey({
    mutation: {
      onSuccess: () => invalidateApi("/api/v1/artists/me", "/api/v1/surveys"),
    },
  });
}

// 조기 마감 (진행 중 + allowedActions 에 CLOSE_EARLY). 응답은 그대로 남는다
export function useCloseArtistSurveyEarly() {
  return useCloseSurveyEarly({
    mutation: {
      onSettled: () => invalidateApi("/api/v1/artists/me", "/api/v1/surveys"),
    },
  });
}

// 수요조사 열기 (사진 업로드 → 등록, 제안에서 왔으면 제안 수락도 함께)
export function useOpenSurvey() {
  return useMutation({
    mutationKey: ["createSurvey"],
    mutationFn: async ({ draft, proposalId }: { draft: SurveyFormDraft; proposalId?: string }) => {
      const imageFileIds = await uploadImages(draft.photos, "PROJECT_IMAGE");
      return createSurvey({
        title: draft.title.trim(),
        goodsType: GOODS_TO_SERVER[draft.goodsType ?? "etc"],
        imageFileIds,
        priceTiers: draft.tiers.map((tier) => ({
          minQuantity: Number(tier.quantity),
          unitPrice: Number(tier.price),
        })),
        maxQuantityPerPerson: Number(draft.maxPerPerson) || undefined,
        deadline: draft.deadline ?? "",
        goalAmount: Number(draft.targetAmount),
        sourceProposalId: proposalId ? Number(proposalId) : undefined,
      });
    },
    onSuccess: () =>
      invalidateApi("/api/v1/artists/me", "/api/v1/surveys", "/api/v1/members/me/proposals"),
  });
}
