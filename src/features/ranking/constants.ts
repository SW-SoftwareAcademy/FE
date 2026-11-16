import type { ArtistRankingType, CoproductionRankingPeriod } from "@/features/ranking/types";

export const ARTIST_RANKING_LABEL: Record<ArtistRankingType, string> = {
  followerGrowth: "팔로워 증가",
  mostBoarded: "탑승 많은",
  newcomer: "신규 작가",
};

export const COPRODUCTION_PERIOD_LABEL: Record<CoproductionRankingPeriod, string> = {
  realtime: "실시간",
  weekly: "주간",
  monthly: "월간",
};

export const RANKING_RULES = [
  { title: "팔로워 증가", description: "지난 7일 동안 새로 늘어난 팔로워 수" },
  { title: "탑승 많은", description: "진행 중인 배에 모인 수량 합계" },
  { title: "신규 작가", description: "최근 30일 안에 인증받은 작가 중 팔로워 증가 순" },
  { title: "국가 기준", description: "내가 설정한 국가 팬들의 데이터로 집계해요" },
];
