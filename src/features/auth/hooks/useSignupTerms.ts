import { GetTermsGroup } from "@/shared/api/generated/model";
import { useGetTerms } from "@/shared/api/generated/terms/terms";
import { STALE_TIME } from "@/shared/api/queryClient";

import { MARKETING_TERMS_ID, type SignupTerm, toSignupTerms } from "@/features/auth/lib/terms";

export { MARKETING_TERMS_ID, toSignupTerms };
export type { SignupTerm };

export type TermsVariant = "fan" | "artist";

// 가입 약관 (서버 SIGNUP 그룹) + 작가면 작가 약관. 선택 약관은 맨 뒤로
export default function useSignupTerms(variant: TermsVariant) {
  const query = useGetTerms(
    { group: GetTermsGroup.SIGNUP },
    { query: { staleTime: STALE_TIME.static } },
  );
  const serverTerms = toSignupTerms(query.data?.terms ?? [], true);
  // 작가 약관도 서버(ARTIST 그룹)에서 받는다. 가입 때는 화면에서 확인만 하고 작가 신청 때 동의를 보낸다
  const artistQuery = useGetTerms(
    { group: GetTermsGroup.ARTIST },
    { query: { staleTime: STALE_TIME.static, enabled: variant === "artist" } },
  );
  const extra = variant === "artist" ? toSignupTerms(artistQuery.data?.terms ?? [], false) : [];
  const terms = [
    ...serverTerms.filter(({ required }) => required),
    ...extra,
    ...serverTerms.filter(({ required }) => !required),
  ];

  const loading = query.isPending || (variant === "artist" && artistQuery.isPending);
  const failed = query.isError || (variant === "artist" && artistQuery.isError);

  return {
    terms,
    loading,
    failed,
    retry: () => {
      void query.refetch();
      if (variant === "artist") void artistQuery.refetch();
    },
    // 게시 전(빈 목록)이면 가입 요청에서 서버가 503 AUTH503_01 로 안내한다
    hasRequired: (agreed: string[]) =>
      !loading &&
      !failed &&
      terms.filter(({ required }) => required).every(({ key }) => agreed.includes(key)),
  };
}

// 화면에 보인 서버 약관 전부를 동의 여부와 함께 보낸다
export const toAgreements = (terms: SignupTerm[], agreed: string[]) =>
  terms
    .filter(({ server }) => server)
    .map(({ key }) => ({ termsId: key, agreed: agreed.includes(key) }));
