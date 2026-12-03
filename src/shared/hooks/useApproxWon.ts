import { useCallback } from "react";
import { useGetCountries } from "@/shared/api/generated/common/common";
import { useGetMe } from "@/shared/api/generated/member/member";
import { STALE_TIME } from "@/shared/api/queryClient";
import { useLanguageStore } from "@/shared/i18n";
import {
  approxWon,
  type DisplayCurrency,
  ratePerWon,
  toDisplayCurrency,
} from "@/shared/lib/approxWon";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 원화 옆 참고 금액 함수. 회원이 고른 표시 통화를 따르고(비로그인은 달러),
// currency 를 넘기면 그 통화로 고정한다 (작가 등록 화면의 '팬에게 보이는 달러').
// 그 통화의 서버 표시 환율이 없으면 참고 금액을 숨긴다
export default function useApproxWon(currency?: DisplayCurrency) {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const language = useLanguageStore((state) => state.language);
  const { data: memberCurrency } = useGetMe({
    query: {
      enabled: isLoggedIn && !currency,
      select: (me) => toDisplayCurrency(me.displayCurrency),
      staleTime: STALE_TIME.long,
    },
  });
  const { data: rates } = useGetCountries(undefined, {
    query: {
      select: (data) => data.registrationPolicy?.displayExchangeRates,
      staleTime: STALE_TIME.static,
    },
  });

  const display = currency ?? (isLoggedIn ? memberCurrency : undefined) ?? "USD";
  const rate = ratePerWon(rates, display);

  return useCallback(
    (won: number, serverUsd?: number | string | null) =>
      approxWon(won, { currency: display, ratePerWon: rate, serverUsd }),
    // 언어가 바뀌면 '약' 문구도 다시 만든다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [display, rate, language],
  );
}
