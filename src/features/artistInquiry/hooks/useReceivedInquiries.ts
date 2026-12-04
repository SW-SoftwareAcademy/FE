import { useMemo } from "react";
import {
  INQUIRY_FILTER_STATUS,
  type InquiryFilter,
  toInquiryCounts,
  toReceivedInquiry,
} from "@/features/artistInquiry/lib/receivedInquiry";
import {
  useAnswerReceivedInquiry,
  useGetReceivedInquiries,
  useGetReceivedInquiriesInfinite,
  useGetReceivedInquiry,
} from "@/shared/api/generated/artist-project-inquiry/artist-project-inquiry";
import { flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";

export const RECEIVED_INQUIRY_PATH = "/api/v1/artists/me/inquiries";

// 받은 문의 목록 (무한 스크롤) + 상태별 건수
export function useReceivedInquiries(filter: InquiryFilter) {
  const query = useGetReceivedInquiriesInfinite(
    { status: INQUIRY_FILTER_STATUS[filter] },
    { query: { ...pageInfiniteOptions, staleTime: STALE_TIME.short } },
  );
  const pages = query.data?.pages;
  const inquiries = useMemo(() => flattenPages(pages).map(toReceivedInquiry), [pages]);

  return { ...query, inquiries, counts: toInquiryCounts(pages?.[0]?.counts) };
}

// 메뉴 뱃지: 답변 대기 건수
export function useWaitingInquiryCount() {
  const { data } = useGetReceivedInquiries(
    { status: "WAITING", size: 1 },
    { query: { staleTime: STALE_TIME.short } },
  );
  if (!data) return 0;
  return toInquiryCounts(data.counts).waiting || (data.pageInfo?.totalElements ?? 0);
}

export function useReceivedInquiry(inquiryId?: string) {
  const id = Number(inquiryId);
  return useGetReceivedInquiry(id, undefined, {
    query: { enabled: Number.isInteger(id) && id > 0 },
  });
}

export function useAnswerInquiry() {
  return useAnswerReceivedInquiry({
    mutation: { onSuccess: () => invalidateApi(RECEIVED_INQUIRY_PATH) },
  });
}
