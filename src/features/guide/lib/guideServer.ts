// 조각비책 서버 응답 ↔ 앱 값 변환 (Notion A15~A19). 결과(result)는 Swagger 에 구조가 없어 A18 명세대로 읽는다
import {
  GOODS_TO_SERVER,
  toArrivalCountry,
  toKnownGoodsType,
} from "@/features/artistMode/lib/serverMap";
import {
  AGE_GROUPS,
  CONTENT_GENRES,
  type ContentGenre,
  type GuideAgeGroup,
  REQUIRED_FIELD_COUNT,
  type TargetGender,
} from "@/features/guide/constants";
import type {
  GuideAdvice,
  GuideAnalysis,
  GuideAnalysisResult,
  GuideDraft,
  GuideEvidence,
  GuideFailure,
  GuideHighlight,
  GuideLevel,
  GuideListEntry,
  GuideMarket,
  GuideMotif,
  GuidePricing,
  GuideReportReference,
  GuideSimilarProject,
  GuideSource,
  GuideStatus,
  PricingVerdict,
} from "@/features/guide/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import type {
  GoodsAnalysisDetail,
  GoodsAnalysisInput,
  GoodsAnalysisListItem,
} from "@/shared/api/generated/model";
import { parseServerDate } from "@/shared/api/serverDate";
import { tr } from "@/shared/i18n";

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown) => (typeof value === "string" ? value : "");
const optionalText = (value: unknown) => (typeof value === "string" && value ? value : undefined);
const num = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;
const strings = (value: unknown) =>
  list(value).filter((item): item is string => typeof item === "string");

const STATUS: Record<string, GuideStatus> = {
  DRAFT: "draft",
  ANALYZING: "analyzing",
  COMPLETED: "done",
  FAILED: "failed",
};
export const toGuideStatus = (value?: string): GuideStatus => STATUS[value ?? ""] ?? "draft";

const LEVELS: GuideLevel[] = ["CAUTION", "GOOD", "INFO", "NOTE"];
const toLevel = (value: unknown): GuideLevel | null =>
  LEVELS.find((level) => level === value) ?? null;

const VERDICTS: PricingVerdict[] = ["ENOUGH", "SHORT", "LOSS"];

const toGenres = (value: unknown) =>
  strings(value).filter((item): item is ContentGenre =>
    (CONTENT_GENRES as readonly string[]).includes(item),
  );
const toAgeGroups = (value: unknown) =>
  strings(value).filter((item): item is GuideAgeGroup =>
    (AGE_GROUPS as readonly string[]).includes(item),
  );
const toGender = (value: unknown): TargetGender | undefined =>
  value === "FEMALE" || value === "MALE" ? value : undefined;
const toCountries = (value: unknown) =>
  strings(value)
    .map(toArrivalCountry)
    .filter((code): code is ArrivalCountry => code !== undefined);

// 숫자 칸: 서버 null/없음 → "" (미입력), 0 → "0"
const toField = (value: unknown) => {
  const value_ = num(value);
  return value_ === null ? "" : String(value_);
};

export const emptyGuideDraft = (): GuideDraft => ({
  artworkTitle: "",
  description: "",
  genres: [],
  concept: "",
  countries: [],
  ageGroups: [],
  cost: "",
  price: "",
  minQuantity: "",
  fixedCost: "",
});

export const toGuideDraft = (input?: Json | null): GuideDraft => ({
  artworkTitle: text(input?.workTitle),
  description: text(input?.workDescription),
  goodsType: toKnownGoodsType(text(input?.goodsType)),
  genres: toGenres(input?.contentGenres),
  concept: text(input?.concept),
  countries: toCountries(input?.targetCountryCodes),
  ageGroups: toAgeGroups(input?.targetAgeGroups),
  gender: toGender(input?.targetGender),
  cost: toField(input?.productionCost),
  price: toField(input?.salePrice),
  minQuantity: toField(input?.minProductionQuantity),
  fixedCost: toField(input?.fixedCost),
  proposalId: num(input?.proposalId) ?? undefined,
});

// 필수 6개 중 채운 수
export const filledGuideFields = (draft: GuideDraft) =>
  [
    draft.artworkTitle.trim(),
    draft.description.trim(),
    draft.goodsType,
    draft.genres.length > 0,
    draft.concept.trim(),
    draft.countries.length > 0,
  ].filter(Boolean).length;

export const isGuideDraftReady = (draft: GuideDraft) =>
  filledGuideFields(draft) === REQUIRED_FIELD_COUNT;

// 가격 3칸은 모두 넣거나 모두 비운다 (판 제작비는 따로 선택)
export const pricingFilled = (draft: GuideDraft) =>
  [draft.cost, draft.price, draft.minQuantity].filter((value) => value !== "").length;

export const pricingError = (draft: GuideDraft) => {
  const filled = pricingFilled(draft);
  if (filled === 0) {
    return draft.fixedCost !== ""
      ? tr("판 제작비를 넣으려면 제작 원가 · 판매 가격 · 최소 수량도 넣어 주세요")
      : undefined;
  }
  if (filled < 3) return tr("제작 원가 · 판매 가격 · 최소 수량을 모두 넣거나 모두 비워 주세요");
  if ([draft.cost, draft.price, draft.minQuantity].some((value) => Number(value) < 1)) {
    return tr("제작 원가 · 판매 가격 · 최소 수량은 1 이상으로 넣어 주세요");
  }
  return undefined;
};

const nullableNumber = (value: string) => (value === "" ? null : Number(value));
const trimmedOrNull = (value: string) => (value.trim() ? value.trim() : null);

// A15 저장 · A16 이어쓰기 본문. 비운 선택값은 null 로 보내 해제한다
export const toGuideRequest = (draft: GuideDraft) => {
  const body = {
    workTitle: trimmedOrNull(draft.artworkTitle),
    workDescription: trimmedOrNull(draft.description),
    goodsType: draft.goodsType ? GOODS_TO_SERVER[draft.goodsType] : null,
    contentGenres: draft.genres,
    concept: trimmedOrNull(draft.concept),
    targetCountryCodes: draft.countries,
    targetAgeGroups: draft.ageGroups,
    targetGender: draft.gender ?? null,
    productionCost: nullableNumber(draft.cost),
    salePrice: nullableNumber(draft.price),
    minProductionQuantity: nullableNumber(draft.minQuantity),
    fixedCost: nullableNumber(draft.fixedCost),
    proposalId: draft.proposalId ?? null,
  };
  // 서버는 null 로 선택값을 해제한다 (생성 타입이 null 을 모두 열어 두지 않아 맞춘다)
  return body as unknown as GoodsAnalysisInput;
};

const INPUT_REJECTED = "INPUT_REJECTED";

export const toGuideFailure = (
  failure?: GoodsAnalysisDetail["failure"],
): GuideFailure | undefined => {
  if (!failure?.code) return undefined;
  return {
    kind: failure.code === INPUT_REJECTED ? "input" : "system",
    code: failure.code,
    reason: failure.reason ?? undefined,
    message: failure.message ?? "",
  };
};

const toHighlight = (item: unknown): GuideHighlight | null => {
  if (!isObject(item) || !text(item.text)) return null;
  return {
    level: toLevel(item.level) ?? "INFO",
    countryCode: toArrivalCountry(text(item.countryCode)),
    text: text(item.text),
    evidenceIds: strings(item.evidenceIds),
  };
};

const toMarket = (item: unknown): GuideMarket | null => {
  if (!isObject(item)) return null;
  return {
    countryCode: text(item.countryCode),
    basis: optionalText(item.basis),
    metricLabel: text(item.metricLabel),
    segmentLabel: text(item.segmentLabel),
    targetValue: num(item.targetValue),
    countryValue: num(item.countryValue),
    unit: text(item.unit),
    level: toLevel(item.level),
    evidenceId: optionalText(item.evidenceId),
  };
};

const toAdvice = (item: unknown): GuideAdvice | null =>
  isObject(item) && text(item.text)
    ? {
        countryCode: text(item.countryCode),
        text: text(item.text),
        evidenceIds: strings(item.evidenceIds),
      }
    : null;

const toMotif = (value: unknown): GuideMotif | undefined => {
  if (!isObject(value) || !text(value.name)) return undefined;
  return {
    category: optionalText(value.category),
    name: text(value.name),
    meaning: optionalText(value.meaning),
    suggestion: optionalText(value.suggestion),
    thumbnailUrl: optionalText(value.thumbnailUrl),
    designs: list(value.designs)
      .filter(isObject)
      .filter((design) => text(design.url))
      .map((design) => ({
        did: optionalText(design.did),
        artifact: optionalText(design.artifact),
        url: text(design.url),
      })),
    sourceIds: strings(value.sourceIds),
  };
};

const toPricing = (value: unknown): GuidePricing | undefined => {
  if (!isObject(value)) return undefined;
  const verdict = VERDICTS.find((item) => item === value.verdict) ?? null;
  return {
    productionCost: num(value.productionCost) ?? 0,
    salePrice: num(value.salePrice) ?? 0,
    fixedCost: num(value.fixedCost),
    minProductionQuantity: num(value.minProductionQuantity) ?? 0,
    breakEvenQuantity: num(value.breakEvenQuantity),
    verdict,
  };
};

const toEvidence = (item: unknown): GuideEvidence | null => {
  if (!isObject(item) || !text(item.id)) return null;
  const compare = isObject(item.compare)
    ? { label: text(item.compare.label), value: num(item.compare.value) }
    : null;
  return {
    id: text(item.id),
    countryCode: optionalText(item.countryCode),
    label: text(item.label),
    segmentLabel: optionalText(item.segmentLabel),
    value: num(item.value),
    compare,
    unit: text(item.unit),
    sourceId: optionalText(item.sourceId),
    page: optionalText(item.page),
  };
};

const toSource = (item: unknown): GuideSource | null =>
  isObject(item) && text(item.id)
    ? {
        id: text(item.id),
        title: text(item.title),
        publisher: optionalText(item.publisher),
        year: num(item.year) ?? undefined,
        license: optionalText(item.license),
        url: optionalText(item.url),
      }
    : null;

const toReport = (item: unknown): GuideReportReference | null =>
  isObject(item) && text(item.title)
    ? {
        countryCode: optionalText(item.countryCode),
        title: text(item.title),
        page: optionalText(item.page),
        pdfPage: num(item.pdfPage) ?? undefined,
        url: optionalText(item.url),
      }
    : null;

const toSimilar = (item: unknown): GuideSimilarProject | null =>
  isObject(item) && text(item.title)
    ? {
        projectId: num(item.projectId) ?? undefined,
        status: text(item.status),
        currentQuantity: num(item.currentQuantity) ?? 0,
        goalQuantity: num(item.goalQuantity) ?? 0,
        title: text(item.title),
        artistName: text(item.artistName),
        unitPrice: num(item.unitPrice) ?? 0,
      }
    : null;

const compact = <T>(items: (T | null)[]) => items.filter((item): item is T => item !== null);

export const toGuideResult = (value: unknown): GuideAnalysisResult | undefined => {
  if (!isObject(value)) return undefined;
  const target = isObject(value.appliedTarget) ? value.appliedTarget : {};
  const intro = isObject(value.introTexts) ? value.introTexts : {};
  const rights = isObject(value.rightsNotice) ? optionalText(value.rightsNotice.text) : undefined;

  return {
    appliedTarget: {
      ageGroups: toAgeGroups(target.ageGroups),
      gender: toGender(target.gender),
      inferred: target.inferred === true,
    },
    rightsNotice: rights,
    highlights: compact(list(value.highlights).map(toHighlight)),
    planning: text(value.planning),
    markets: compact(list(value.markets).map(toMarket)),
    conceptAdvices: compact(list(value.conceptAdvices).map(toAdvice)),
    culturalMotif: toMotif(value.culturalMotif),
    pricing: toPricing(value.pricing),
    introTexts: {
      ...(optionalText(intro.ja) ? { ja: text(intro.ja) } : {}),
      ...(optionalText(intro.en) ? { en: text(intro.en) } : {}),
    },
    similarProjects: compact(list(value.similarProjects).map(toSimilar)).slice(0, 3),
    evidence: compact(list(value.evidence).map(toEvidence)),
    sources: compact(list(value.sources).map(toSource)),
    reportReferences: compact(list(value.reportReferences).map(toReport)),
    isDemo: value.isDemo === true,
  };
};

// '11월 9일'
export const formatGuideDate = (value?: string | null) => {
  const date = parseServerDate(value);
  return date
    ? tr("{{month}}월 {{day}}일", { month: date.getMonth() + 1, day: date.getDate() })
    : "";
};

export const toGuideAnalysis = (detail: GoodsAnalysisDetail): GuideAnalysis => {
  const prefill = detail.projectPrefill;
  return {
    id: String(detail.analysisId ?? ""),
    status: toGuideStatus(detail.status),
    version: detail.version ?? 0,
    draft: toGuideDraft(detail.input as Json | undefined),
    analyzedAt: formatGuideDate(detail.analyzedAt) || undefined,
    result: detail.status === "COMPLETED" ? toGuideResult(detail.result) : undefined,
    failure: detail.status === "FAILED" ? toGuideFailure(detail.failure) : undefined,
    prefill: prefill
      ? {
          title: prefill.title ?? "",
          goodsType: toKnownGoodsType(prefill.goodsType),
          unitPrice: prefill.unitPrice ?? 0,
          countries: toCountries(prefill.shipCountryCodes),
          imageFileIds: prefill.imageFileIds ?? [],
        }
      : undefined,
  };
};

export const toGuideListEntry = (item: GoodsAnalysisListItem): GuideListEntry => ({
  id: String(item.analysisId ?? ""),
  status: toGuideStatus(item.status),
  title: item.workTitle ?? "",
  goodsType: toKnownGoodsType(item.goodsType),
  countries: toCountries(item.targetCountryCodes),
  genres: toGenres(item.contentGenres),
  filledCount: item.filledFieldCount ?? 0,
  totalCount: item.totalFieldCount ?? REQUIRED_FIELD_COUNT,
  projectId: item.projectId ?? undefined,
  updatedAt: formatGuideDate(item.updatedAt),
});

// 실패 안내 (K4a). 입력 거절은 '입력 고치기'만, 시스템 실패는 '다시 시도'도 연다
export const guideFailureCopy = (failure?: GuideFailure) => {
  if (!failure || failure.kind === "system") {
    return {
      title: "분석을 완료하지 못했어요",
      body: "입력한 내용은 그대로 있어요 · 잠시 뒤 다시 시도해 주세요",
      retry: true,
    };
  }
  if (failure.reason === "OUT_OF_SCOPE") {
    return {
      title: "한국 문화·콘텐츠와 연결된 기획을 알려 주세요",
      body: "지금 기획에는 적용할 수 있는 공공데이터가 부족해요",
      retry: false,
      // 비책 없이 바로 공동제작을 열 수 있게 안내 아래 버튼을 둔다
      openShip: true,
    };
  }
  if (failure.reason === "INSUFFICIENT_DETAILS") {
    return {
      title: "기획을 조금 더 자세히 알려 주세요",
      body: "작품의 소재 · 모양 · 이야기를 보충하면 분석할 수 있어요",
      retry: false,
    };
  }
  return {
    title: "기획 내용을 확인해 주세요",
    body: failure.message || "굿즈 기획과 관련된 내용만 적어 주세요",
    retry: false,
  };
};
