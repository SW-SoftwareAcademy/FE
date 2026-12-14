import { useCallback, useMemo } from "react";
import { useGetCountries } from "@/shared/api/generated/common/common";
import { STALE_TIME } from "@/shared/api/queryClient";
import { useLanguageStore } from "@/shared/i18n";
import { countryName, rememberCountryNames } from "@/shared/lib/countryName";

// 나라 코드 → 서버 국가 목록(GET /countries?lang=)의 지금 언어 이름. 목록을 받으면 다시 그린다
export default function useCountryName() {
  const language = useLanguageStore((state) => state.language);
  const { data: countries } = useGetCountries(
    { lang: language },
    { query: { select: (data) => data.countries, staleTime: STALE_TIME.static } },
  );

  // 화면 밖 매퍼(countryName)도 같은 이름을 쓰도록 기억해 둔다
  useMemo(() => rememberCountryNames(language, countries), [language, countries]);

  return useCallback(
    (code?: string | null) => countryName(code, language),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language, countries],
  );
}
