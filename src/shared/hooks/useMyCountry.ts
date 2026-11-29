import { useGetMe } from "@/shared/api/generated/member/member";
import { STALE_TIME } from "@/shared/api/queryClient";
import { type MemberCountry, MY_COUNTRY, toCountryCode } from "@/shared/constants/country";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 로그인 회원이 고른 나라 (가입·국가 설정). 비로그인이거나 불러오기 전에는 기본 나라
export default function useMyCountry(): MemberCountry {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const { data } = useGetMe({
    query: {
      enabled: isLoggedIn,
      select: (me) => toCountryCode(me.countryCode),
      staleTime: STALE_TIME.long,
    },
  });

  return isLoggedIn ? (data ?? MY_COUNTRY) : MY_COUNTRY;
}
