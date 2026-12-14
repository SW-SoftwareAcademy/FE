import { useRef, useState } from "react";
import { toServerId } from "@/features/ticket/hooks/useTicketQuery";
import type { ReviewFormValues } from "@/features/review/schema";
import { isReviewRefreshKey, toReviewSubmission } from "@/features/review/lib/reviewSubmission";
import {
  useGetMyParticipationReview,
  useWriteParticipationReview,
} from "@/shared/api/generated/review-write-controller/review-write-controller";
import { toApiError } from "@/shared/api/apiError";
import { queryClient } from "@/shared/api/queryClient";
import { isLocalUri, uploadAsset } from "@/shared/api/upload";

// 내 뱃표 후기 작성 상태 (written·canWrite·저장된 후기). 앱을 다시 켜도 서버 값으로 복구된다
export default function useParticipationReview(ticketId?: string, enabled = true) {
  const participationId = toServerId(ticketId);

  return useGetMyParticipationReview(participationId ?? 0, {
    query: { enabled: enabled && participationId !== undefined },
  });
}

// 후기 저장 뒤 내 후기 상태·뱃표·작가/공동제작 후기 목록을 다시 불러온다
const refreshAfterReview = () =>
  queryClient.invalidateQueries({ predicate: ({ queryKey }) => queryKey.some(isReviewRefreshKey) });

// 사진을 REVIEW_IMAGE 로 먼저 올리고 받은 url 로 후기를 저장한다
export function useSubmitReview(ticketId?: string) {
  const participationId = toServerId(ticketId);
  // 다시 시도할 때 같은 사진을 또 올리지 않도록 (같은 요청 재전송은 같은 reviewId)
  const uploaded = useRef(new Map<string, string>());
  const write = useWriteParticipationReview();

  const uploadPhotos = async (photos: ReviewFormValues["photos"]) => {
    const urls: string[] = [];
    for (const uri of photos) {
      if (!isLocalUri(uri)) continue;
      let url = uploaded.current.get(uri);
      if (!url) {
        url = (await uploadAsset({ uri }, "REVIEW_IMAGE")).url;
        if (!url) throw new Error("upload url missing");
        uploaded.current.set(uri, url);
      }
      urls.push(url);
    }
    return urls;
  };

  const [isPending, setPending] = useState(false);

  const submit = async (values: ReviewFormValues) => {
    if (participationId === undefined) throw new Error("invalid participation");
    setPending(true);
    try {
      const imageUrls = await uploadPhotos(values.photos);
      const result = await write.mutateAsync({
        participationId,
        data: toReviewSubmission(values, imageUrls),
      });
      refreshAfterReview();
      return result;
    } catch (error) {
      // 이미 작성됐거나 작성 불가(409)면 서버 상태를 다시 읽어 버튼을 맞춘다
      if (toApiError(error).status === 409) refreshAfterReview();
      throw error;
    } finally {
      setPending(false);
    }
  };

  return { submit, isPending };
}
