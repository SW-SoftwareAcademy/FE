import type { TermsResponseTermsItem } from "@/shared/api/generated/model";

export interface PolicyTerm {
  id: string;
  title: string;
  body: string;
}

// 약관 및 정책 메뉴: 본문이 있는(볼 수 있는) 약관만, 서버 순서대로
export const toPolicyTerms = (terms: TermsResponseTermsItem[] = []): PolicyTerm[] =>
  terms
    .filter((term) => term.canView !== false && term.content?.trim())
    .map((term, index) => ({
      id: term.termsId ?? String(index),
      title: term.title ?? "",
      body: term.content ?? "",
    }));
