import { useEffect } from "react";
import { getGetMeQueryKey, useGetMe } from "@/shared/api/generated/member/member";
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
      // 작성 글 번역(?lang=)은 쿼리 키에 없어 언어가 바뀌면 전부 다시 받는다 (내 정보는 이미 최신)
      // 내 굿즈 제안 · 수요조사 응답(/members/me/...)도 번역이 바뀌므로 내 정보 키 하나만 뺀다
      const meKey = getGetMeQueryKey()[0];
      void queryClient.invalidateQueries({
        predicate: (query) => !(query.queryKey.length === 1 && query.queryKey[0] === meKey),
      });
    });
  }, [language]);

  return language;
}
