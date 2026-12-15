import { useEffect, useState } from "react";
import { GetTermsGroup } from "@/shared/api/generated/model";
import { getGetTermsQueryOptions, useGetTerms } from "@/shared/api/generated/terms/terms";
import { queryClient, STALE_TIME } from "@/shared/api/queryClient";

import { MARKETING_TERMS_ID, type SignupTerm, toSignupTerms } from "@/features/auth/lib/terms";

export { MARKETING_TERMS_ID, toSignupTerms };
export type { SignupTerm };

export type TermsVariant = "fan" | "artist";

// 이만큼 넘게 불러오는 중이면 '다시 불러오기' 를 함께 보여 준다
export const TERMS_SLOW_MS = 8000;

// 약관은 고정 값이라 오래 기다리지 않는다: 한 번 짧게 기다린 뒤 다시 시도, 그래도 안 되면 바로 실패 표시.
// 연결 상태 감지가 늦어도 멈춰 있지 않게 오프라인 판단과 상관없이 요청한다
const TERMS_QUERY = {
  staleTime: STALE_TIME.static,
  retry: 1,
  retryDelay: 1000,
  networkMode: "always",
} as const;
const TERMS_REQUEST = { timeout: TERMS_SLOW_MS };

// 가입 화면에 들어오기 전에 미리 받아 둔다 (이미 있으면 다시 받지 않음)
export const prefetchSignupTerms = () => {
  [GetTermsGroup.SIGNUP, GetTermsGroup.ARTIST].forEach((group) => {
    void queryClient.prefetchQuery(
      getGetTermsQueryOptions({ group }, { query: TERMS_QUERY, request: TERMS_REQUEST }),
    );
  });
};

// 불러오는 중이 오래 이어지는지 (다시 불러오기를 누르면 처음부터 센다)
const useSlow = (loading: boolean, round: number) => {
  const [slowRound, setSlowRound] = useState<number>();
  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setSlowRound(round), TERMS_SLOW_MS);
    return () => clearTimeout(timer);
  }, [loading, round]);
  return loading && slowRound === round;
};

// 가입 약관 (서버 SIGNUP 그룹) + 작가면 작가 약관. 선택 약관은 맨 뒤로
export default function useSignupTerms(variant: TermsVariant) {
  const query = useGetTerms(
    { group: GetTermsGroup.SIGNUP },
    { query: TERMS_QUERY, request: TERMS_REQUEST },
  );
  const serverTerms = toSignupTerms(query.data?.terms ?? [], true);
  // 작가 약관도 서버(ARTIST 그룹)에서 받는다. 가입 때는 화면에서 확인만 하고 작가 신청 때 동의를 보낸다
  const artistQuery = useGetTerms(
    { group: GetTermsGroup.ARTIST },
    {
      query: { ...TERMS_QUERY, enabled: variant === "artist" },
      request: TERMS_REQUEST,
    },
  );
  const extra = variant === "artist" ? toSignupTerms(artistQuery.data?.terms ?? [], false) : [];
  const terms = [
    ...serverTerms.filter(({ required }) => required),
    ...extra,
    ...serverTerms.filter(({ required }) => !required),
  ];

  const loading = query.isPending || (variant === "artist" && artistQuery.isPending);
  const failed = query.isError || (variant === "artist" && artistQuery.isError);
  const [round, setRound] = useState(0);
  const slow = useSlow(loading, round);

  return {
    terms,
    loading,
    failed,
    slow,
    retry: () => {
      setRound((value) => value + 1);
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
