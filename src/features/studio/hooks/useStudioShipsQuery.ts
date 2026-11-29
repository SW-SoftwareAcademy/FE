import { useMemo } from "react";
import {
  dateKeyOf,
  GOODS_TO_SERVER,
  monthDayLabel,
  remainingLabel,
  toGoodsType,
} from "@/features/artistMode/lib/serverMap";
import { daysLeft } from "@/features/artistSurvey/lib/surveyResult";
import type { StudioFilter, StudioShip, StudioShipStatus } from "@/features/studio/types";
import { useGetMyStudioItemsInfinite } from "@/shared/api/generated/artist-project-studio/artist-project-studio";
import type { GetMyStudioItemsDisplayStateItem as GetMyStudioItemsDisplayState } from "@/shared/api/generated/model/getMyStudioItemsDisplayStateItem";
import type { StudioProjectItem } from "@/shared/api/generated/model/studioProjectItem";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { flattenPages, pageInfiniteOptions, totalCountOf } from "@/shared/api/pagination";
import { STALE_TIME } from "@/shared/api/queryClient";
import { formatWon } from "@/shared/lib/currency";

export const STATUS_TO_DISPLAY_STATE: Record<StudioShipStatus, GetMyStudioItemsDisplayState> = {
  survey: "SURVEY",
  recruiting: "RECRUITING",
  paying: "PAYMENT",
  failed: "FAILED",
  paid: "PAYMENT_COMPLETE",
  making: "PRODUCTION",
  made: "PRODUCTION_COMPLETE",
  shipped: "SHIPPED",
};

const toStatus = (item: StudioProjectItem): StudioShipStatus => {
  switch (item.displayState) {
    case "SURVEY":
    case "SURVEY_CLOSED":
      return "survey";
    case "RECRUITING":
      return "recruiting";
    case "PAYMENT":
      return "paying";
    case "PAYMENT_COMPLETE":
      return "paid";
    case "PRODUCTION":
      return "making";
    case "PRODUCTION_COMPLETE":
      return "made";
    case "SHIPPED":
      return "shipped";
    default:
      // ENDED = 발송 완료·모집 실패·게시 중단
      return item.status === "SHIPPED" ? "shipped" : "failed";
  }
};

const ratio = (value?: number, total?: number) => (total && total > 0 ? (value ?? 0) / total : 0);

const fundedSummary = (item: StudioProjectItem) =>
  `${formatWon(item.fundedAmount ?? 0)} · ${item.achievementRate ?? Math.round(ratio(item.fundedAmount, item.goalAmount) * 100)}%`;

const deadlineDetail = (value?: string) => {
  const key = dateKeyOf(value);
  if (!key) return "";
  const left = daysLeft(key);
  return left <= 0 ? "오늘 마감" : `마감 D-${left}`;
};

export const toStudioShip = (item: StudioProjectItem): StudioShip => {
  const status = toStatus(item);
  const base = {
    id: String(item.id),
    title: item.title ?? "",
    image: resolveFileUrl(item.thumbnailUrl) ?? "",
    status,
    goodsType: toGoodsType(item.goodsType),
    surveyId: item.type === "SURVEY" ? String(item.id) : undefined,
  };
  const needsAttention = (item.attentionReasons?.length ?? 0) > 0;

  switch (status) {
    case "survey":
      return {
        ...base,
        summary: `응답 ${item.respondentCount ?? 0}명 · ${item.requestedQuantity ?? 0}개`,
        detail:
          item.displayState === "SURVEY_CLOSED" ? "결과 확인" : deadlineDetail(item.surveyDeadline),
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
    case "paying": {
      const left = remainingLabel(item.paymentDeadline);
      return {
        ...base,
        summary: `${item.paidCount ?? 0}/${item.participantCount ?? 0}명 결제`,
        detail: left === "마감됨" ? "결제 마감 · 처리 필요" : left ? `${left} 남음` : "",
        progress: ratio(item.paidCount, item.participantCount),
      };
    }
    case "made":
      return {
        ...base,
        summary: fundedSummary(item),
        detail: item.shipmentPending ? "송장 입력 전" : "",
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
    case "paid":
    case "making":
    case "shipped": {
      const shipDate = monthDayLabel(item.expectedShippingDate);
      return {
        ...base,
        summary: fundedSummary(item),
        detail: status === "paid" ? "제작 시작 전" : shipDate && `발송 ${shipDate}`,
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
    }
    default:
      return {
        ...base,
        summary: fundedSummary(item),
        detail: needsAttention ? "처리 필요" : "",
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
  }
};

// 공방 목록: 검색어·상태·굿즈 종류는 서버에서 거른다 (최신순만 지원)
export default function useStudioShipsQuery(keyword: string, filter: StudioFilter) {
  const status = filter.statuses[0];
  const goodsType = filter.goodsTypes[0];
  const query = useGetMyStudioItemsInfinite(
    {
      keyword: keyword.trim() || undefined,
      displayState: status ? [STATUS_TO_DISPLAY_STATE[status]] : undefined,
      goodsType: goodsType ? [GOODS_TO_SERVER[goodsType]] : undefined,
      sort: "LATEST",
    },
    { query: { ...pageInfiniteOptions, staleTime: STALE_TIME.short } },
  );
  const pages = query.data?.pages;
  const ships = useMemo(() => flattenPages(pages).map(toStudioShip), [pages]);

  return { ...query, ships, totalCount: totalCountOf(pages) };
}
