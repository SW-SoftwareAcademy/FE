import type { ContentGenre, GuideAgeGroup, TargetGender } from "@/features/guide/constants";
import type { GoodsType } from "@/features/artist/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import type { ImageAsset } from "@/shared/types/image";

export type GuidePlanStatus = "draft" | "done";

export interface GuideInput {
  artworkTitle: string;
  description: string;
  goodsType?: GoodsType;
  concept: string;
  countries: ArrivalCountry[];
  cost: string;
  price: string;
  minQuantity: string;
}

export interface GuideSimilar {
  title: string;
  price: number;
  result: string;
  failed: boolean;
}

export interface GuideResult {
  analyzedAt: string;
  recommendCountry: ArrivalCountry;
  recommendReason: string;
  analysis: string;
  interest: { country: ArrivalCountry; score: number }[];
  interestSource: string;
  concept: string;
  motif: string;
  motifSource: string;
  plateCost: number;
  breakEven?: number;
  quantityNote?: string;
  copy: { ko: string; ja: string; en: string };
  kStory: string;
  similar: GuideSimilar[];
}

export interface GuideRecord {
  id: string;
  status: GuidePlanStatus;
  updatedAt: string;
  image?: ImageAsset;
  input: GuideInput;
  result?: GuideResult;
  proposalId?: string;
}

// ── 서버 연결 (A15~A19) ──────────────────────────────────────────────

export type GuideStatus = "draft" | "analyzing" | "done" | "failed";

// 입력 화면 값. 숫자 칸은 입력 그대로 문자열 (빈 값 = 미입력, "0" = 0원)
export interface GuideDraft {
  artworkTitle: string;
  description: string;
  goodsType?: GoodsType;
  genres: ContentGenre[];
  concept: string;
  countries: ArrivalCountry[];
  ageGroups: GuideAgeGroup[];
  gender?: TargetGender;
  cost: string;
  price: string;
  minQuantity: string;
  fixedCost: string;
  proposalId?: number;
}

export type GuideLevel = "CAUTION" | "GOOD" | "INFO" | "NOTE";

export interface GuideHighlight {
  level: GuideLevel;
  countryCode?: ArrivalCountry;
  text: string;
  evidenceIds: string[];
}

export interface GuideMarket {
  countryCode: string;
  basis?: string;
  metricLabel: string;
  segmentLabel: string;
  targetValue: number | null;
  countryValue: number | null;
  unit: string;
  level: GuideLevel | null;
  evidenceId?: string;
}

export interface GuideAdvice {
  countryCode: string;
  text: string;
  evidenceIds: string[];
}

export interface GuideMotif {
  category?: string;
  name: string;
  meaning?: string;
  suggestion?: string;
  thumbnailUrl?: string;
  designs: { did?: string; artifact?: string; url: string }[];
  sourceIds: string[];
}

export type PricingVerdict = "ENOUGH" | "SHORT" | "LOSS";

export interface GuidePricing {
  productionCost: number;
  salePrice: number;
  fixedCost: number | null;
  minProductionQuantity: number;
  breakEvenQuantity: number | null;
  verdict: PricingVerdict | null;
}

export interface GuideEvidence {
  id: string;
  countryCode?: string;
  label: string;
  segmentLabel?: string;
  value: number | null;
  compare: { label: string; value: number | null } | null;
  unit: string;
  sourceId?: string;
  page?: string;
}

export interface GuideSource {
  id: string;
  title: string;
  publisher?: string;
  year?: number;
  license?: string;
  url?: string;
}

export interface GuideReportReference {
  countryCode?: string;
  title: string;
  page?: string;
  pdfPage?: number;
  url?: string;
}

export interface GuideSimilarProject {
  projectId?: number;
  status: string;
  currentQuantity: number;
  goalQuantity: number;
  title: string;
  artistName: string;
  unitPrice: number;
}

export interface GuideAnalysisResult {
  appliedTarget: { ageGroups: GuideAgeGroup[]; gender?: TargetGender; inferred: boolean };
  rightsNotice?: string;
  highlights: GuideHighlight[];
  planning: string;
  markets: GuideMarket[];
  conceptAdvices: GuideAdvice[];
  culturalMotif?: GuideMotif;
  pricing?: GuidePricing;
  introTexts: Partial<Record<"ja" | "en", string>>;
  similarProjects: GuideSimilarProject[];
  evidence: GuideEvidence[];
  sources: GuideSource[];
  reportReferences: GuideReportReference[];
  isDemo: boolean;
}

// 입력 거절(input): 입력 고치기만 · 시스템 실패(system): 고치기 + 다시 시도
export interface GuideFailure {
  kind: "input" | "system";
  code: string;
  reason?: string;
  message: string;
}

export interface GuidePrefill {
  title: string;
  goodsType?: GoodsType;
  unitPrice: number;
  countries: ArrivalCountry[];
  imageFileIds: number[];
}

export interface GuideAnalysis {
  id: string;
  status: GuideStatus;
  version: number;
  draft: GuideDraft;
  analyzedAt?: string;
  result?: GuideAnalysisResult;
  failure?: GuideFailure;
  prefill?: GuidePrefill;
}

export interface GuideListEntry {
  id: string;
  status: GuideStatus;
  title: string;
  goodsType?: GoodsType;
  countries: ArrivalCountry[];
  genres: ContentGenre[];
  filledCount: number;
  totalCount: number;
  projectId?: number;
  updatedAt: string;
}
