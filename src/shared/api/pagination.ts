// 서버 목록 응답: { content, pageInfo: { page, size, totalElements, totalPages } } (page 는 0부터)
// 빈 목록은 content=[] · totalElements=0 · totalPages=0. size 는 1~100 (넘으면 400 GLOBAL400)
interface PageInfo {
  page?: number;
  totalPages?: number;
  totalElements?: number;
}

interface PageResponse<T> {
  content?: T[];
  pageInfo?: PageInfo;
}

// API마다 서버 기본값이 다르다 (게시물 30 등). 앱이 정해 보낼 때 쓰는 값
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// 생성된 useXxxInfinite 훅에 그대로 넘기는 페이지 옵션
// pageInfo.page + 1 < totalPages 일 때만 다음 페이지를 요청한다 (서버 명세 기준)
export const pageInfiniteOptions = {
  initialPageParam: 0,
  getNextPageParam: (lastPage: PageResponse<unknown> | undefined) => {
    const info = lastPage?.pageInfo;
    if (info?.page === undefined || info.totalPages === undefined) return undefined;

    return info.page + 1 < info.totalPages ? info.page + 1 : undefined;
  },
} as const;

// 무한 스크롤 결과의 모든 페이지 항목을 한 배열로
export const flattenPages = <T>(pages: (PageResponse<T> | undefined)[] | undefined): T[] =>
  pages?.flatMap((page) => page?.content ?? []) ?? [];

export const totalCountOf = (pages: (PageResponse<unknown> | undefined)[] | undefined) =>
  pages?.[0]?.pageInfo?.totalElements ?? 0;
