import { toMyProposal, toMySurveyResponse } from "@/features/mypage/lib/toMyActivity";
import { useGetMyProposalsInfinite } from "@/shared/api/generated/goods-proposal/goods-proposal";
import { useGetMySurveyResponsesInfinite } from "@/shared/api/generated/member/member";
import {
  DEFAULT_PAGE_SIZE,
  flattenPages,
  pageInfiniteOptions,
  totalCountOf,
} from "@/shared/api/pagination";

const PARAMS = { size: DEFAULT_PAGE_SIZE };

// 내 굿즈 제안·수요조사 응답 (무한 스크롤)
export default function useMyActivity() {
  const proposals = useGetMyProposalsInfinite(PARAMS, {
    query: {
      ...pageInfiniteOptions,
      select: (data) => ({
        items: flattenPages(data.pages).map(toMyProposal),
        total: totalCountOf(data.pages),
      }),
    },
  });
  const responses = useGetMySurveyResponsesInfinite(PARAMS, {
    query: {
      ...pageInfiniteOptions,
      select: (data) => ({
        items: flattenPages(data.pages).map(toMySurveyResponse),
        total: totalCountOf(data.pages),
      }),
    },
  });

  return { proposals, responses };
}
