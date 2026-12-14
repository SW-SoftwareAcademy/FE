import { useMutation } from "@tanstack/react-query";
import { toApplyErrorMessage } from "@/features/artistApply/lib/portfolioUrl";
import {
  type ArtistApplyForm,
  useArtistApplyStore,
} from "@/features/artistApply/store/artistApplyStore";
import { ApiError } from "@/shared/api/apiError";
import { applyArtist } from "@/shared/api/generated/artist-application/artist-application";
import { UploadFilePurpose } from "@/shared/api/generated/model";
import { useGetTerms } from "@/shared/api/generated/terms/terms";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";
import { uploadAssets } from "@/shared/api/upload";

const ARTIST_TERMS_NOT_READY = "ARTIST_TERMS_NOT_READY";

const blankToUndefined = (value: string) => value.trim() || undefined;

// 포트폴리오 파일을 먼저 올리고 받은 fileId 로 작가 신청을 보낸다
export default function useSubmitArtistApply() {
  const terms = useGetTerms({ group: "ARTIST" }, { query: { staleTime: STALE_TIME.static } });

  const mutation = useMutation({
    mutationFn: async (form: ArtistApplyForm) => {
      // 화면의 필수 약관에 모두 동의해야 신청 버튼이 열리므로 서버 작가 약관 전체에 동의로 보낸다
      // 캐시가 비어 있으면(아직 미게시였던 경우 포함) 한 번 다시 받아 본다
      const termsData = terms.data?.terms?.length
        ? terms.data
        : (await terms.refetch({ throwOnError: true })).data;
      const agreements = (termsData?.terms ?? []).flatMap(({ termsId }) =>
        termsId ? [{ termsId, agreed: true }] : [],
      );
      // 서버에 작가 약관이 아직 게시되지 않으면 빈 목록이 온다 · 가짜 약관 ID 로 보내지 않고 막는다
      if (agreements.length === 0) {
        throw new ApiError({
          status: 503,
          code: ARTIST_TERMS_NOT_READY,
          message: "작가 약관을 준비하고 있어요. 잠시 후 다시 신청해 주세요",
        });
      }
      const portfolioFileIds = await uploadAssets(form.files, UploadFilePurpose.ARTIST_PORTFOLIO);
      try {
        return await applyArtist({
          artistName: form.artistName,
          snsUrl: blankToUndefined(form.sns),
          portfolioUrl: blankToUndefined(form.portfolioUrl),
          portfolioFileIds,
          agreements,
        });
      } catch (error) {
        // 승인 취소(REVOKED) 계정은 서버가 403 을 준다
        if (error instanceof ApiError && error.status === 403) {
          throw new ApiError({
            status: 403,
            code: error.code,
            message: "승인이 취소된 계정은 다시 신청할 수 없어요 · 고객센터로 문의해 주세요",
          });
        }
        // 입력 형식 오류는 서버 필드명·원문 대신 지금 언어의 문구로
        const message = toApplyErrorMessage(error);
        if (message && error instanceof ApiError) {
          throw new ApiError({ status: error.status, code: error.code, message, data: error.data });
        }
        throw error;
      }
    },
    onSuccess: (_data, form) => {
      useArtistApplyStore.getState().submit(form);
      invalidateApi("/api/v1/members/me", "/api/v1/artist-applications");
    },
  });

  return mutation;
}
