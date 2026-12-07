import type { ImageAsset } from "@/shared/types/image";

export type SurveyStatus = "open" | "opened" | "cancelled";

export interface SurveyTier {
  minQuantity: number;
  price: number;
  // 서버가 회원 표시 통화로 환산한 문구. 없으면 원화로 보여 준다
  priceText?: string;
}

export interface SurveyCountryResponse {
  label: string;
  quantity: number;
  isMine: boolean;
}

export interface SurveySpec {
  label: string;
  value: string;
}

export interface Survey {
  id: string;
  status: SurveyStatus;
  artistId: string;
  artistName: string;
  title: string;
  description: string;
  image: ImageAsset;
  cardImage: ImageAsset;
  deadlineDate: string;
  dDay: number;
  baseRespondentCount: number;
  baseQuantity: number;
  tiers: SurveyTier[];
  countryResponses: SurveyCountryResponse[];
  specs: SurveySpec[];
  maxPerPerson?: number;
  myCountryLabel: string;
  proposerName?: string;
  openedGoal?: number;
  openedProjectId?: string;
  artistMessage?: string;
  // 기계 번역됐을 때만 있는 작가의 말 원문 (원문 보기)
  artistMessageOriginal?: string;
  // 마감됐지만 결과(공동제작 전환·진행 안 함)가 아직 정해지지 않음
  closed?: boolean;
  // 서버에서 받은 내 응답 수량 (있으면 base 합계에 이미 내 응답이 들어 있다)
  myQuantity?: number;
}
