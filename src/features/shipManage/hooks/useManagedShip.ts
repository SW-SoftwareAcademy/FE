import { useMutation } from "@tanstack/react-query";
import { useMemo } from "react";
import type { PaidFilter } from "@/features/shipManage/components/ShipParts";
import { toManagedShip, toPassenger } from "@/features/shipManage/lib/shipState";
import type { ShipAction, Shipment } from "@/features/shipManage/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import {
  useChangeMyProjectShippingDate,
  useChangeMyProjectStatus,
  useGetMyProject,
  useGetMyProjectParticipantsInfinite,
  useShipProjectCountry,
} from "@/shared/api/generated/artist-project-studio/artist-project-studio";
import { createPost } from "@/shared/api/generated/artist-post/artist-post";
import type { GetMyProjectParticipantsPaymentFilter } from "@/shared/api/generated/model/getMyProjectParticipantsPaymentFilter";
import { flattenPages, pageInfiniteOptions, totalCountOf } from "@/shared/api/pagination";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";
import { uploadImages } from "@/shared/api/upload";

const PAYMENT_FILTER: Record<PaidFilter, GetMyProjectParticipantsPaymentFilter> = {
  all: "ALL",
  waiting: "PENDING",
  paid: "PAID",
};

const toProjectId = (shipId?: string) => {
  const id = Number(shipId);
  return Number.isInteger(id) && id > 0 ? id : 0;
};

const invalidateShip = (projectId: number) =>
  invalidateApi(
    `/api/v1/artists/me/projects/${projectId}`,
    "/api/v1/artists/me/studio-items",
    "/api/v1/artists/me/dashboard",
  );

// 배 관리 상세 (결제 상태가 자주 바뀌어 짧게 캐시)
export default function useManagedShip(shipId?: string) {
  const projectId = toProjectId(shipId);
  return useGetMyProject(projectId, undefined, {
    query: { enabled: projectId > 0, select: toManagedShip, staleTime: STALE_TIME.short },
  });
}

// 탑승자 목록 (결제 상태로 거름)
export function useShipPassengers(shipId: string | undefined, filter: PaidFilter = "all") {
  const projectId = toProjectId(shipId);
  const query = useGetMyProjectParticipantsInfinite(
    projectId,
    { paymentFilter: PAYMENT_FILTER[filter] },
    { query: { ...pageInfiniteOptions, enabled: projectId > 0, staleTime: STALE_TIME.short } },
  );
  const pages = query.data?.pages;
  const passengers = useMemo(() => flattenPages(pages).map(toPassenger), [pages]);

  return { ...query, passengers, totalCount: totalCountOf(pages) };
}

// 상태 변경: 연장(deadline 은 해당일 23:59:59) · 실패 확정 · 결제 완료 처리 · 제작 시작 · 제작 완료
export function useChangeShipStatus(shipId?: string) {
  const projectId = toProjectId(shipId);
  const mutation = useChangeMyProjectStatus({
    mutation: { onSuccess: () => invalidateShip(projectId) },
  });

  return {
    ...mutation,
    change: (action: ShipAction, version: number, deadlineKey?: string) =>
      mutation.mutateAsync({
        projectId,
        data: {
          action,
          expectedVersion: version,
          deadline: deadlineKey ? `${deadlineKey}T23:59:59` : undefined,
        },
      }),
  };
}

// 예상 발송일 바꾸기 (날짜만 · 시간대 없음). 실패해도 다시 불러와 새 version 을 받는다
export function useChangeShipDate(shipId?: string) {
  const projectId = toProjectId(shipId);
  const mutation = useChangeMyProjectShippingDate({
    mutation: { onSettled: () => invalidateShip(projectId) },
  });

  return {
    ...mutation,
    change: (dateKey: string, version: number) =>
      mutation.mutateAsync({
        projectId,
        data: { expectedShippingDate: dateKey, expectedVersion: version },
      }),
  };
}

// 나라별 발송 완료 처리
export function useShipCountry(shipId?: string) {
  const projectId = toProjectId(shipId);
  const mutation = useShipProjectCountry({
    mutation: { onSuccess: () => invalidateShip(projectId) },
  });

  return {
    ...mutation,
    ship: (country: ArrivalCountry, shipment: Shipment, version: number) =>
      mutation.mutateAsync({
        projectId,
        countryCode: country,
        data: {
          carrier: shipment.carrier,
          trackingNumber: shipment.tracking.trim(),
          trackingUrl: shipment.link.trim() || undefined,
          expectedVersion: version,
        },
      }),
  };
}

// 샘플 완료: 샘플 사진 게시물(SAMPLE_COMPLETED)을 올리면 탑승자에게 알림이 가고 발송이 열린다
export function useCompleteSample(shipId?: string) {
  const projectId = toProjectId(shipId);
  return useMutation({
    mutationKey: ["createPost", "sample", projectId],
    mutationFn: async (photos: string[]) => {
      const imageFileIds = await uploadImages(photos, "POST_IMAGE");
      return createPost({
        imageFileIds,
        content: "샘플이 나왔어요",
        linkType: "PROJECT",
        linkedProjectId: projectId,
        notifyParticipants: true,
        productionMilestone: "SAMPLE_COMPLETED",
      });
    },
    onSuccess: () => {
      invalidateShip(projectId);
      invalidateApi("/api/v1/artists", "/api/v1/posts");
    },
  });
}
