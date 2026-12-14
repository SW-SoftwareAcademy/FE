import type { GoodsType } from "@/features/artist/types";
import type { ImageAsset } from "@/shared/types/image";

export type StudioShipStatus =
  "survey" | "recruiting" | "paying" | "failed" | "paid" | "making" | "made" | "shipped";

export interface StudioShip {
  id: string;
  title: string;
  image: ImageAsset;
  status: StudioShipStatus;
  goodsType: GoodsType;
  summary: string;
  detail: string;
  progress: number;
  surveyId?: string;
  // 모집·결제 미달로 작가 결정(연장·실패 확정 등)이 필요한 항목
  decisionRequired?: boolean;
}

export type StudioSort = "newest" | "deadline";

export interface StudioFilter {
  statuses: StudioShipStatus[];
  goodsTypes: GoodsType[];
  // '결정 필요' 칩 (서버 displayState=DECISION_REQUIRED)
  decisionRequired?: boolean;
}

export const EMPTY_STUDIO_FILTER: StudioFilter = { statuses: [], goodsTypes: [] };

export type ProposalBoxStatus = "new" | "accepted" | "rejected";

export type RejectReason = "schedule" | "similar" | "artwork" | "etc";

export interface ReceivedProposal {
  id: string;
  fanNickname: string;
  // 제안한 팬의 나라 코드 (화면에서 서버 국가 이름으로 바꾼다)
  countryCode?: string;
  countryLabel: string;
  receivedAt: string;
  goodsType: GoodsType;
  artworkTitle: string;
  image: ImageAsset;
  priceLabel: string;
  message: string;
  // 기계 번역됐을 때만 있는 원문 (원문 보기)
  artworkTitleOriginal?: string;
  // 팬이 작가 게시물을 골랐으면 그 게시물 id (작품 칸은 그 게시물 내용으로 보여 준다)
  referencePostId?: string;
  messageOriginal?: string;
  status: ProposalBoxStatus;
  rejectReason?: RejectReason;
  surveyId?: string;
}
