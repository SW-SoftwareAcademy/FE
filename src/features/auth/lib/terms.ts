// 서버 약관(GET /terms) → 화면 약관 (화면 · 네트워크 의존 없는 순수 변환)
import { tr } from "@/shared/i18n";

export interface SignupTerm {
  key: string;
  label: string;
  required: boolean;
  note?: string;
  body?: string;
  // 서버 가입 약관이면 가입 요청 agreements 로 보낸다 (작가 약관은 작가 신청 때 보낸다)
  server: boolean;
}

export const MARKETING_TERMS_ID = "MARKETING";

// 서버 약관(GET /terms) → 화면 약관. server: 가입 요청 agreements 로 보낼지
export const toSignupTerms = (
  terms: {
    termsId?: string;
    title?: string;
    required?: boolean;
    canView?: boolean;
    content?: string;
  }[],
  server: boolean,
): SignupTerm[] =>
  terms.flatMap((term) =>
    term.termsId
      ? [
          {
            key: term.termsId,
            label: `[${term.required ? tr("필수") : tr("선택")}] ${term.title ?? ""}`,
            required: Boolean(term.required),
            note:
              term.termsId === MARKETING_TERMS_ID
                ? tr("공동제작 소식을 푸시 알림으로 받아요")
                : undefined,
            body: term.canView && term.content ? term.content : undefined,
            server,
          },
        ]
      : [],
  );
