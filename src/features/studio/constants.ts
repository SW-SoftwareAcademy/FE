import type {
  ProposalBoxStatus,
  RejectReason,
  StudioShipStatus,
  StudioSort,
} from "@/features/studio/types";

export const STUDIO_STATUS_LABEL: Record<StudioShipStatus, string> = {
  survey: "수요조사 중",
  recruiting: "모집 중",
  paying: "결제 진행 중",
  failed: "모집 실패",
  paid: "결제 완료",
  making: "제작 중",
  made: "제작 완료",
  shipped: "발송 완료",
};

export const STUDIO_STATUS_TONE: Record<
  StudioShipStatus,
  { bg: string; text: string; bar: string }
> = {
  survey: { bg: "#E4EEE6", text: "#4F7A5A", bar: "#4F7A5A" },
  recruiting: { bg: "#E6E8F1", text: "#3F4A7C", bar: "#3F4A7C" },
  paying: { bg: "#F6E7E4", text: "#B75B51", bar: "#B75B51" },
  failed: { bg: "#FBEAE6", text: "#D2643F", bar: "#D2643F" },
  paid: { bg: "#E6E8F1", text: "#3F4A7C", bar: "#3F4A7C" },
  making: { bg: "#F3EEDF", text: "#22201C", bar: "#22201C" },
  made: { bg: "#F3EEDF", text: "#22201C", bar: "#22201C" },
  shipped: { bg: "#EFE9DC", text: "#6E675D", bar: "#8F8F8F" },
};

export const STUDIO_SORT_LABEL: Record<StudioSort, string> = {
  newest: "최신순",
  deadline: "마감 가까운 순",
};

export const PROPOSAL_BOX_LABEL: Record<ProposalBoxStatus, string> = {
  new: "새 제안",
  accepted: "수락함",
  rejected: "반려함",
};

export const REJECT_REASON_LABEL: Record<RejectReason, string> = {
  schedule: "이번엔 일정이 어려워요",
  similar: "비슷한 굿즈를 준비하고 있어요",
  artwork: "이 작품으로는 만들기 어려워요",
  etc: "기타",
};
