import { GetTermsGroup } from "@/shared/api/generated/model";
import { useGetTerms } from "@/shared/api/generated/terms/terms";
import { STALE_TIME } from "@/shared/api/queryClient";

export type TermsVariant = "fan" | "artist";

export interface SignupTerm {
  key: string;
  label: string;
  required: boolean;
  note?: string;
  body?: string;
  // 서버 가입 약관이면 가입 요청 agreements 로 보낸다 (작가 약관은 별도 API 예정이라 화면에서만 확인)
  server: boolean;
}

export const MARKETING_TERMS_ID = "MARKETING";

const ARTIST_TERMS: SignupTerm[] = [
  {
    key: "artistService",
    label: "[필수] 작가 이용약관",
    required: true,
    server: false,
    body: "제1조 (작가의 의무)\n작가는 직접 창작한 작품으로만 공동제작을 열 수 있어요.\n\n제2조 (공동제작 운영)\n목표 수량과 일정은 작가가 정하고, 출항 뒤 제작·발송 소식을 탑승자에게 알려야 해요.\n\n제3조 (제재)\n약관을 지키지 않은 공동제작은 신고를 거쳐 내려갈 수 있어요.",
  },
  {
    key: "settlement",
    label: "[필수] 정산·수수료 정책",
    required: true,
    server: false,
    body: "수수료\n판매 금액의 10%를 JOGAKBO 수수료로 받아요. 배송비·관세는 정산에서 빠져요.\n\n정산 시점\n카드 결제분은 발송 완료 뒤 3일 안에 관리자 확인 후 계좌로 보내요.\nUSDC 결제분은 출항할 때 작가 지갑으로 바로 보내요.",
  },
  { key: "original", label: "[필수] 직접 창작한 작품만 올려요", required: true, server: false },
  {
    key: "noAi",
    label: "[필수] AI 생성물·남의 캐릭터로 만들지 않아요",
    required: true,
    server: false,
  },
];

// 가입 약관 (서버 SIGNUP 그룹) + 작가면 작가 약관. 선택 약관은 맨 뒤로
export default function useSignupTerms(variant: TermsVariant) {
  const query = useGetTerms(
    { group: GetTermsGroup.SIGNUP },
    { query: { staleTime: STALE_TIME.static } },
  );
  const serverTerms: SignupTerm[] = (query.data?.terms ?? []).flatMap((term) =>
    term.termsId
      ? [
          {
            key: term.termsId,
            label: `[${term.required ? "필수" : "선택"}] ${term.title ?? ""}`,
            required: Boolean(term.required),
            note:
              term.termsId === MARKETING_TERMS_ID
                ? "공동제작 소식을 푸시 알림으로 받아요"
                : undefined,
            body: term.canView && term.content ? term.content : undefined,
            server: true,
          },
        ]
      : [],
  );
  const extra = variant === "artist" ? ARTIST_TERMS : [];
  const terms = [
    ...serverTerms.filter(({ required }) => required),
    ...extra,
    ...serverTerms.filter(({ required }) => !required),
  ];

  const loading = query.isPending;
  const failed = query.isError;

  return {
    terms,
    loading,
    failed,
    retry: () => query.refetch(),
    // 게시 전(빈 목록)이면 가입 요청에서 서버가 503 AUTH503_01 로 안내한다
    hasRequired: (agreed: string[]) =>
      !loading &&
      !failed &&
      terms.filter(({ required }) => required).every(({ key }) => agreed.includes(key)),
  };
}

// 화면에 보인 서버 약관 전부를 동의 여부와 함께 보낸다
export const toAgreements = (terms: SignupTerm[], agreed: string[]) =>
  terms
    .filter(({ server }) => server)
    .map(({ key }) => ({ termsId: key, agreed: agreed.includes(key) }));
