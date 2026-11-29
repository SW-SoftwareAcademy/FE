import { useMutation } from "@tanstack/react-query";
import {
  toGuideAnalysis,
  toGuideListEntry,
  toGuideRequest,
  toGuideStatus,
} from "@/features/guide/lib/guideServer";
import type { GuideDraft, GuideStatus } from "@/features/guide/types";
import {
  createGoodsAnalysis,
  getGetGoodsAnalysisQueryOptions,
  runGoodsAnalysis,
  updateGoodsAnalysis,
  useGetGoodsAnalysis,
  useGetMyGoodsAnalysesInfinite,
} from "@/shared/api/generated/goods-analysis/goods-analysis";
import type { GetMyGoodsAnalysesStatus, GoodsAnalysisPatch } from "@/shared/api/generated/model";
import { DEFAULT_PAGE_SIZE, flattenPages, pageInfiniteOptions } from "@/shared/api/pagination";
import { invalidateApi, queryClient } from "@/shared/api/queryClient";

const GUIDE_PATHS = ["/api/v1/goods-analyses", "/api/v1/artists/me/goods-analyses"];
const refreshGuides = () => invalidateApi(...GUIDE_PATHS);

// 서버가 다음 조회 시각을 주지 않으면 3초 (A19 pollAfterSeconds 기본값)
export const DEFAULT_POLL_SECONDS = 3;

export const toServerAnalysisId = (id?: string) => {
  const value = Number(id);
  return Number.isInteger(value) && value > 0 ? value : undefined;
};

// 기획 하나 (입력 · 진행 · 결과). 분석 중이면 pollSeconds 마다 다시 조회하고 끝나면 멈춘다
export function useGuideAnalysis(id?: string, pollSeconds = DEFAULT_POLL_SECONDS) {
  const analysisId = toServerAnalysisId(id);
  return useGetGoodsAnalysis(analysisId ?? 0, {
    query: {
      enabled: analysisId !== undefined,
      select: toGuideAnalysis,
      refetchInterval: (query) =>
        toGuideStatus(query.state.data?.status) === "analyzing" ? pollSeconds * 1000 : false,
    },
  });
}

// 화면 밖에서 최신 상세를 한 번 읽는다 (불러오기 · 버전 충돌 뒤 최신 버전 확인)
export const fetchGuideAnalysis = async (id: string) =>
  toGuideAnalysis(
    await queryClient.fetchQuery({
      ...getGetGoodsAnalysisQueryOptions(Number(id)),
      staleTime: 0,
    }),
  );

const FILTER_STATUS: Partial<Record<GuideStatus, GetMyGoodsAnalysesStatus>> = {
  draft: "DRAFT",
  analyzing: "ANALYZING",
  done: "COMPLETED",
  failed: "FAILED",
};

// 내 기획 목록 (최근 수정순) · counts 는 필터와 무관한 상태별 전체 건수
export function useGuideList(status?: GuideStatus) {
  const query = useGetMyGoodsAnalysesInfinite(
    { size: DEFAULT_PAGE_SIZE, status: status ? FILTER_STATUS[status] : undefined },
    { query: { ...pageInfiniteOptions } },
  );
  const first = query.data?.pages[0];
  return {
    ...query,
    entries: flattenPages(query.data?.pages).map(toGuideListEntry),
    counts: {
      all: first?.counts?.all ?? 0,
      draft: first?.counts?.draft ?? 0,
      analyzing: first?.counts?.analyzing ?? 0,
      done: first?.counts?.completed ?? 0,
      failed: first?.counts?.failed ?? 0,
    },
  };
}

// 저장: 처음이면 A15 생성, 있으면 A16 이어쓰기(expectedVersion). 결과로 id · version
export function useSaveGuide() {
  return useMutation({
    mutationKey: ["saveGuide"],
    mutationFn: async (input: { id?: string; version: number; draft: GuideDraft }) => {
      const body = toGuideRequest(input.draft);
      const analysisId = toServerAnalysisId(input.id);
      const saved = analysisId
        ? await updateGoodsAnalysis(analysisId, {
            // A16 은 A15 의 모든 필드를 받는다 (생성 타입은 일부만 적혀 있다)
            ...(body as unknown as GoodsAnalysisPatch),
            expectedVersion: input.version,
          })
        : await createGoodsAnalysis(body);
      return { id: String(saved.analysisId ?? input.id ?? ""), version: saved.version ?? 0 };
    },
    onSuccess: refreshGuides,
  });
}

// A19 분석 요청 · 재시도. 202 후 pollAfterSeconds 를 돌려준다
export function useRunGuide() {
  return useMutation({
    mutationKey: ["runGuide"],
    mutationFn: async (input: { id: string; version: number }) => {
      const run = await runGoodsAnalysis(Number(input.id), { expectedVersion: input.version });
      return { pollSeconds: run.pollAfterSeconds ?? DEFAULT_POLL_SECONDS };
    },
    onSuccess: refreshGuides,
  });
}
