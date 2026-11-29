import { useQueries } from "@tanstack/react-query";
import {
  type InquiryCategory,
  inquiryTitle,
  toChatEntries,
} from "@/features/support/lib/inquiryChat";
import {
  getGetMySupportInquiryQueryOptions,
  useCreateSupportInquiry,
  useGetMySupportInquiries,
} from "@/shared/api/generated/support-inquiry/support-inquiry";
import { invalidateApi } from "@/shared/api/queryClient";

// 대화로 보여 줄 최근 문의 수 (목록은 내용이 없어서 상세를 함께 부른다)
const RECENT_SIZE = 20;
const INQUIRY_PATH = "/api/v1/support/inquiries";

export default function useInquiryChat() {
  const list = useGetMySupportInquiries({ page: 0, size: RECENT_SIZE });
  const ids = (list.data?.content ?? [])
    .map((item) => item.inquiryId)
    .filter((id): id is number => id !== undefined);

  const details = useQueries({
    queries: ids.map((id) => getGetMySupportInquiryQueryOptions(id)),
  });
  const entries = toChatEntries(
    details.map((query) => query.data).filter((data) => data !== undefined),
  );

  return {
    entries,
    loading: list.isPending || details.some((query) => query.isPending),
    error: list.error ?? details.find((query) => query.error)?.error ?? null,
    refetch: () => {
      void list.refetch();
      details.forEach((query) => void query.refetch());
    },
  };
}

export const useSendInquiry = () => {
  const create = useCreateSupportInquiry({
    mutation: { onSuccess: () => invalidateApi(INQUIRY_PATH) },
  });

  return {
    sending: create.isPending,
    send: (category: InquiryCategory, content: string) =>
      create.mutateAsync({
        data: { category, title: inquiryTitle(content), content: content.trim() },
      }),
  };
};
