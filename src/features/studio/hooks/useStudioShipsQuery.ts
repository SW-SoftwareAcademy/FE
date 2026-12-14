import { useMemo } from "react";
import {
  dateKeyOf,
  GOODS_TO_SERVER,
  monthDayLabel,
  remainingLabel,
  toGoodsType,
} from "@/features/artistMode/lib/serverMap";
import { daysLeft } from "@/features/artistSurvey/lib/surveyResult";
import type {
  StudioFilter,
  StudioShip,
  StudioShipStatus,
  StudioSort,
} from "@/features/studio/types";
import { useGetMyStudioItemsInfinite } from "@/shared/api/generated/artist-project-studio/artist-project-studio";
import type { GetMyStudioItemsDisplayStateItem as GetMyStudioItemsDisplayState } from "@/shared/api/generated/model/getMyStudioItemsDisplayStateItem";
import type { StudioProjectItem } from "@/shared/api/generated/model/studioProjectItem";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { flattenPages, pageInfiniteOptions, totalCountOf } from "@/shared/api/pagination";
import { STALE_TIME } from "@/shared/api/queryClient";
import { formatWon } from "@/shared/lib/currency";
import { translated } from "@/shared/lib/translation";
import { tr } from "@/shared/i18n";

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
      // ENDED = SHIPPED(발송 완료) + FAILED(실패, 결정 대기 포함) + TAKEN_DOWN(내림)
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
  return left <= 0 ? tr("오늘 마감") : tr("마감 D-{{n}}", { n: left });
};

export const toStudioShip = (item: StudioProjectItem): StudioShip => {
  const status = toStatus(item);
  const base = {
    id: String(item.id),
    title: translated(item.translation, "title", item.title) ?? "",
    image: resolveFileUrl(item.thumbnailUrl) ?? "",
    status,
    goodsType: toGoodsType(item.goodsType),
    surveyId: item.type === "SURVEY" ? String(item.id) : undefined,
    decisionRequired: item.decisionRequired === true,
  };
  const needsAttention = (item.attentionReasons?.length ?? 0) > 0;

  switch (status) {
    case "recruiting":
      return {
        ...base,
        summary: fundedSummary(item),
        detail: needsAttention ? tr("처리 필요") : deadlineDetail(item.fundingEndAt),
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
    case "survey":
      return {
        ...base,
        summary: tr("응답 {{people}}명 · {{n}}개", {
          people: item.respondentCount ?? 0,
          n: item.requestedQuantity ?? 0,
        }),
        detail:
          item.displayState === "SURVEY_CLOSED"
            ? tr("결과 확인")
            : deadlineDetail(item.surveyDeadline),
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
    case "paying": {
      const left = remainingLabel(item.paymentDeadline);
      return {
        ...base,
        summary: tr("{{paid}}/{{total}}명 결제", {
          paid: item.paidCount ?? 0,
          total: item.participantCount ?? 0,
        }),
        detail:
          left === tr("마감됨")
            ? tr("결제 마감 · 처리 필요")
            : left
              ? tr("{{left}} 남음", { left })
              : "",
        progress: ratio(item.paidCount, item.participantCount),
      };
    }
    case "made":
      return {
        ...base,
        summary: fundedSummary(item),
        detail: item.shipmentPending ? tr("송장 입력 전") : "",
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
    case "paid":
    case "making":
    case "shipped": {
      const shipDate = monthDayLabel(item.expectedShippingDate);
      return {
        ...base,
        summary: fundedSummary(item),
        detail:
          status === "paid"
            ? tr("제작 시작 전")
            : shipDate && tr("발송 {{date}}", { date: shipDate }),
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
    }
    default:
      return {
        ...base,
        summary: fundedSummary(item),
        detail: needsAttention ? tr("처리 필요") : "",
        progress: ratio(item.fundedAmount, item.goalAmount),
      };
  }
};

const SORT_TO_SERVER: Record<StudioSort, "LATEST" | "DEADLINE"> = {
  newest: "LATEST",
  deadline: "DEADLINE",
};

// 상태 칩 + '결정 필요' 칩 → 서버 displayState (여러 개는 OR)
export const toDisplayStates = (filter: StudioFilter) => {
  const states: GetMyStudioItemsDisplayState[] = filter.statuses.map(
    (status) => STATUS_TO_DISPLAY_STATE[status],
  );
  if (filter.decisionRequired) states.push("DECISION_REQUIRED");
  return states.length > 0 ? states : undefined;
};

// counts 에 키가 없을 수 있다 (없으면 숫자를 보이지 않는다)
export const decisionRequiredCount = (counts?: Record<string, number> | null) => {
  const value = counts?.DECISION_REQUIRED;
  return typeof value === "number" ? value : undefined;
};

// 공방 목록: 검색어 · 상태(여러 개) · 굿즈 종류(여러 개) · 정렬을 서버에서 처리한다
export default function useStudioShipsQuery(
  keyword: string,
  filter: StudioFilter,
  sort: StudioSort = "newest",
) {
  const query = useGetMyStudioItemsInfinite(
    {
      keyword: keyword.trim() || undefined,
      displayState: toDisplayStates(filter),
      goodsType:
        filter.goodsTypes.length > 0
          ? filter.goodsTypes.map((type) => GOODS_TO_SERVER[type])
          : undefined,
      sort: SORT_TO_SERVER[sort],
    },
    { query: { ...pageInfiniteOptions, staleTime: STALE_TIME.short } },
  );
  const pages = query.data?.pages;
  const ships = useMemo(() => flattenPages(pages).map(toStudioShip), [pages]);

  const decisionCount = decisionRequiredCount(pages?.[0]?.counts);

  return { ...query, ships, totalCount: totalCountOf(pages), decisionCount };
}
