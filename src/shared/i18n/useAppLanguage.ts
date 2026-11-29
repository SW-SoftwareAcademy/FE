import { useEffect } from "react";
import { useGetMe } from "@/shared/api/generated/member/member";
import { queryClient, STALE_TIME } from "@/shared/api/queryClient";
import i18n, { deviceLanguage, pickLanguage, setAppLanguage } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";

// 루트에서 한 번. 언어가 바뀌면 앱 문구를 바꾸고 서버 데이터(번역된 콘텐츠)를 다시 불러온다
export default function useAppLanguage() {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const { data: memberLanguage } = useGetMe({
    query: {
      enabled: isLoggedIn,
      select: (me) => me.preferredLanguage,
      staleTime: STALE_TIME.long,
    },
  });
  const language = pickLanguage({
    isLoggedIn,
    memberLanguage,
    device: deviceLanguage(),
  });

  useEffect(() => {
    if (i18n.language === language) return;
    void setAppLanguage(language).then(() => {
      // 회원 목록 · 상세 문구는 서버가 저장 언어로 주므로 다시 받는다 (내 정보는 이미 최신)
      void queryClient.invalidateQueries({
        predicate: (query) => !JSON.stringify(query.queryKey).includes("/api/v1/members/me"),
      });
    });
  }, [language]);

  return language;
}
