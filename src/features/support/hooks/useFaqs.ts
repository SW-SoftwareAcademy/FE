import { useGetFaqs } from "@/shared/api/generated/support/support";
import type { FaqsResponse } from "@/shared/api/generated/model";
import { STALE_TIME } from "@/shared/api/queryClient";

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

// 서버가 표시 순서대로 준다 · 질문이 빈 항목은 뺀다
export const toFaqs = (data: FaqsResponse): Faq[] =>
  (data.faqs ?? [])
    .filter((faq) => faq.question?.trim())
    .map((faq, index) => ({
      id: String(faq.faqId ?? index),
      question: faq.question ?? "",
      answer: faq.answer ?? "",
    }));

// 질문 언어는 생략하면 회원 저장 언어 (비로그인 ko)
export default function useFaqs() {
  return useGetFaqs(undefined, { query: { select: toFaqs, staleTime: STALE_TIME.long } });
}
