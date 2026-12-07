import { useCallback } from "react";
import { useGetCountries } from "@/shared/api/generated/common/common";
import { STALE_TIME } from "@/shared/api/queryClient";
import { useLanguageStore } from "@/shared/i18n";
import { countryApprox } from "@/shared/lib/approxWon";

// 작가 화면의 원화 옆 나라별 참고 금액 함수.
// (won, ["JP", "US"]) → "일본 약 ¥1,343 · 미국 약 $8" (서버 표시 환율 기준, 없으면 undefined)
export default function useCountryApprox() {
  const language = useLanguageStore((state) => state.language);
  const { data: rates } = useGetCountries(undefined, {
    query: {
      select: (data) => data.registrationPolicy?.displayExchangeRates,
      staleTime: STALE_TIME.static,
    },
  });

  return useCallback(
    (won: number, countries: readonly string[]) => countryApprox(won, countries, rates),
    // 언어가 바뀌면 나라 이름 · '약' 문구도 다시 만든다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rates, language],
  );
}
