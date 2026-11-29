import type { ArtistApplyStatus } from "@/features/artistApply/store/artistApplyStore";
import type { AgeGroup } from "@/features/auth/constants";
import type { CurrencyCode, LanguageCode } from "@/features/settings/store/settingsStore";

export interface MyProfile {
  nickname: string;
  email: string;
  joinedLabel: string;
  profileImageUrl?: string;
  age?: AgeGroup;
  countryCode?: string;
  language: LanguageCode;
  currency: CurrencyCode;
  followingCount: number;
  proposalCount: number;
  surveyResponseCount: number;
  pastParticipationCount: number;
  defaultAddressSummary?: string;
  // revoked: 승인됐다가 취소됨 (신청 조회 상태에는 REVOKED 가 없어 따로 둔다)
  artistApply: { status: ArtistApplyStatus; appliedAt?: Date; revoked?: boolean };
}

export type ProposalStatus = "pending" | "coproduction" | "survey" | "declined";
export type ResponseStatus = "open" | "coproduction" | "dropped";

export interface MyProposal {
  id: string;
  artistName: string;
  goodsLabel: string;
  title: string;
  sentAt: string;
  status: ProposalStatus;
  targetId?: string;
  reply?: string;
}

export interface MySurveyResponse {
  id: string;
  surveyId: string;
  artistName: string;
  kindLabel: string;
  title: string;
  respondedAt: string;
  status: ResponseStatus;
  // 마감됐거나 결과가 정해져 더 바꿀 수 없는 응답
  closed: boolean;
  quantity: number;
  targetId?: string;
}
