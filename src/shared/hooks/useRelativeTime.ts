import { useCallback } from "react";
import { useLanguageStore } from "@/shared/i18n";
import { formatRelativeTime } from "@/shared/lib/format";

// createdAt → 지금 앱 언어의 상대 시간 ("5일 전" · "5日前"). 언어가 바뀌면 다시 그린다
export default function useRelativeTime() {
  const language = useLanguageStore((state) => state.language);
  return useCallback(
    (createdAt?: string | null) =>
      createdAt ? formatRelativeTime(createdAt, new Date(), language) : "",
    [language],
  );
}
