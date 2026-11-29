// 작가 신청 약관 (서버 ARTIST 그룹). 필수 약관에 모두 동의해야 신청할 수 있다
import { toSignupTerms } from "@/features/auth/lib/terms";
import { GetTermsGroup } from "@/shared/api/generated/model";
import { useGetTerms } from "@/shared/api/generated/terms/terms";
import { STALE_TIME } from "@/shared/api/queryClient";

export default function useArtistTerms() {
  const query = useGetTerms(
    { group: GetTermsGroup.ARTIST },
    { query: { staleTime: STALE_TIME.static } },
  );
  const terms = toSignupTerms(query.data?.terms ?? [], true);

  return {
    terms,
    loading: query.isPending,
    failed: query.isError,
    retry: () => void query.refetch(),
    hasRequired: (agreed: string[]) =>
      terms.length > 0 &&
      terms.filter(({ required }) => required).every(({ key }) => agreed.includes(key)),
  };
}
