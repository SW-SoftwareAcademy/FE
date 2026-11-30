// 조각비책 결과 화면 문구 (K6 · Notion A18 화면 반영)
import { AGE_GROUP_LABEL, GENDER_LABEL } from "@/features/guide/constants";
import type {
  GuideAnalysisResult,
  GuideEvidence,
  GuideLevel,
  GuidePricing,
  GuideSource,
} from "@/features/guide/types";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { tr } from "@/shared/i18n";

export const LEVEL_LABEL: Record<GuideLevel, string> = {
  CAUTION: "주의",
  GOOD: "좋음",
  INFO: "정보",
  NOTE: "참고",
};

export const LEVEL_TONE: Record<GuideLevel, { bg: string; text: string }> = {
  CAUTION: { bg: "#FBEAE6", text: "#B75B51" },
  GOOD: { bg: "#E3EDE8", text: "#4F7A5A" },
  INFO: { bg: "#E6E8F1", text: "#3F4A7C" },
  NOTE: { bg: "#F3EEDF", text: "#6E675D" },
};

// 'GLOBAL' 등 앱이 모르는 코드는 그대로
export const countryName = (code?: string) =>
  code ? tr(COUNTRY_LABEL[code as CountryCode] ?? code) : "";

// '10·20대 · 여성 대상으로 봤어요' (서버가 짐작한 타깃일 때만)
export const inferredTargetNote = (result: GuideAnalysisResult) => {
  const { appliedTarget } = result;
  if (!appliedTarget.inferred) return undefined;
  const ages = appliedTarget.ageGroups.map((age) => AGE_GROUP_LABEL[age].replace("대", ""));
  const parts = [
    ages.length > 0 ? tr("{{ages}}대", { ages: ages.join("·") }) : "",
    appliedTarget.gender ? tr(GENDER_LABEL[appliedTarget.gender]) : "",
  ].filter(Boolean);
  return parts.length > 0
    ? tr("타깃을 따로 고르지 않아 {{target}} 대상으로 봤어요", { target: parts.join(" · ") })
    : undefined;
};

const formatValue = (value: number | null, unit: string) =>
  value === null ? tr("자료 없음") : `${value}${unit}`;

// 근거 한 줄: '한국 캐릭터 경험률 (10·20대) 32.2% · 일본 전체 25.4% · 2026 해외한류실태조사 78쪽'
export const evidenceLine = (evidence: GuideEvidence, sources: GuideSource[]) => {
  const source = sources.find((item) => item.id === evidence.sourceId);
  return [
    `${evidence.label}${evidence.segmentLabel ? ` (${evidence.segmentLabel})` : ""} ${formatValue(evidence.value, evidence.unit)}`,
    evidence.compare
      ? `${evidence.compare.label} ${formatValue(evidence.compare.value, evidence.unit)}`
      : "",
    [source?.title, evidence.page].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(" · ");
};

export const findEvidence = (result: GuideAnalysisResult, ids: (string | undefined)[]) =>
  ids
    .map((id) => result.evidence.find((item) => item.id === id))
    .filter((item): item is GuideEvidence => item !== undefined);

// 막대 길이(0~1). %가 아니면 비교값과 대상값 중 큰 값을 기준으로
export const barRatio = (value: number | null, unit: string, max: number) => {
  if (value === null) return 0;
  const base = unit === "%" ? 100 : max;
  return base > 0 ? Math.max(0, Math.min(1, value / base)) : 0;
};

export interface PricingView {
  rows: { label: string; value: string; bold?: boolean }[];
  note: string;
  warn: boolean;
}

// 가격 영역. 판 제작비가 없으면 손익분기를 만들지 않고, 0 은 0원으로 보여 준다
export const pricingView = (pricing: GuidePricing): PricingView => {
  const { breakEvenQuantity, fixedCost, minProductionQuantity, verdict } = pricing;
  const rows = [
    { label: tr("판매 가격 (개당)"), value: formatWon(pricing.salePrice) },
    { label: tr("제작 원가 (개당)"), value: formatWon(pricing.productionCost) },
    {
      label: tr("판 제작비 (한 번)"),
      value: fixedCost === null ? tr("입력 안 함") : formatWon(fixedCost),
    },
    { label: tr("최소 제작 수량"), value: tr("{{n}}개", { n: minProductionQuantity }) },
  ];

  if (verdict === "LOSS") {
    return {
      rows,
      note: tr("판매 가격이 제작 원가보다 낮거나 같아서 팔수록 손해예요. 가격을 다시 정해 주세요"),
      warn: true,
    };
  }
  if (fixedCost === null || breakEvenQuantity === null) {
    return { rows, note: tr("판 제작비를 넣으면 손익분기 수량을 계산해요"), warn: false };
  }

  const breakEven = {
    label: tr("손익분기 수량"),
    value: tr("{{n}}개", { n: breakEvenQuantity }),
    bold: true,
  };
  const base = tr(
    "입력한 제작비와 판매가 기준으로 {{breakEven}}개 판매 시 고정비를 회수할 수 있어요. 최소 제작 수량은 {{min}}개예요",
    { breakEven: breakEvenQuantity, min: minProductionQuantity },
  );
  return {
    rows: [...rows, breakEven],
    note:
      verdict === "SHORT" ? tr("{{base}}. 최소 제작 수량이 손익분기보다 적어요", { base }) : base,
    warn: verdict === "SHORT",
  };
};

const SIMILAR_STATUS: Record<string, string> = {
  SHIPPED: "출항",
  FAILED: "모집 실패",
  PRODUCTION: "제작 중",
  PAYMENT: "결제 진행 중",
  RECRUITING: "모집 중",
  TAKEN_DOWN: "내려감",
};

export const similarResult = (status: string, current: number, goal: number) =>
  tr("{{status}} · {{current}}/{{goal}}개", {
    status: tr(SIMILAR_STATUS[status] ?? status),
    current,
    goal,
  });

// 판매 문구 탭: 응답에 있는 언어만 (JP → 日本語, US·PH → English)
export const INTRO_TAB_LABEL = { ja: "日本語", en: "English" } as const;
export const introTabs = (result: GuideAnalysisResult) =>
  (["ja", "en"] as const).filter((lang) => Boolean(result.introTexts[lang]));
