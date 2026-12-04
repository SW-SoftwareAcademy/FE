import {
  emptyGuideDraft,
  guideFailureCopy,
  filledGuideFields,
  isGuideDraftReady,
  pricingError,
  toGuideAnalysis,
  toGuideListEntry,
  toGuideRequest,
} from "@/features/guide/lib/guideServer";
import {
  barRatio,
  evidenceLine,
  inferredTargetNote,
  introTabs,
  pricingView,
} from "@/features/guide/lib/guideResultView";
import type { GoodsAnalysisDetail } from "@/shared/api/generated/model";

// 서버는 null 을 보내지만 생성 타입에는 null 이 빠진 필드가 있어 그대로 넣어 본다
const analyze = (value: object) => toGuideAnalysis(value as GoodsAnalysisDetail);

// Notion A18 응답 예시 (달토끼) 일부
const detail = {
  analysisId: 15,
  status: "COMPLETED",
  version: 3,
  input: {
    workTitle: "달토끼",
    workDescription: "한국 설화 속 달토끼",
    goodsType: "KEYRING",
    contentGenres: ["ORIGINAL_CHARACTER", "TRADITIONAL"],
    concept: "귀엽고 전통적인 분위기",
    targetCountryCodes: ["JP", "US"],
    targetAgeGroups: ["AGE_10S", "AGE_20S"],
    productionCost: 5000,
    salePrice: 12000,
    minProductionQuantity: 30,
    fixedCost: 0,
  },
  result: {
    appliedTarget: { ageGroups: ["AGE_10S", "AGE_20S"], gender: null, inferred: false },
    rightsNotice: null,
    highlights: [
      { level: "CAUTION", countryCode: "JP", text: "일본 29.7%", evidenceIds: ["JP-R2"] },
    ],
    planning: "강점이 있어요",
    markets: [
      {
        countryCode: "JP",
        metricLabel: "한국 캐릭터 경험률",
        segmentLabel: "10·20대",
        targetValue: 32.2,
        countryValue: null,
        unit: "%",
        level: "GOOD",
        evidenceId: "JP-R1",
      },
    ],
    conceptAdvices: [{ countryCode: "US", text: "영상으로", evidenceIds: [] }],
    culturalMotif: null,
    pricing: {
      productionCost: 5000,
      salePrice: 12000,
      fixedCost: null,
      minProductionQuantity: 30,
      breakEvenQuantity: null,
      verdict: null,
    },
    introTexts: { ja: "月のうさぎ" },
    similarProjects: [
      { projectId: 1, status: "SHIPPED", title: "a", artistName: "x" },
      { projectId: 2, status: "FAILED", title: "b", artistName: "x" },
      { projectId: 3, status: "SHIPPED", title: "c", artistName: "x" },
      { projectId: 4, status: "SHIPPED", title: "d", artistName: "x" },
    ],
    evidence: [
      {
        id: "JP-R1",
        label: "한국 캐릭터 경험률",
        value: 32.2,
        compare: { label: "일본 전체", value: 25.4 },
        unit: "%",
        sourceId: "HALLYU_SURVEY",
        page: "78쪽",
      },
    ],
    sources: [{ id: "HALLYU_SURVEY", title: "2026 해외한류실태조사(2025년 기준)" }],
    isDemo: false,
  },
  failure: null,
  projectPrefill: {
    title: "달토끼 아크릴 키링",
    goodsType: "KEYRING",
    unitPrice: 12000,
    shipCountryCodes: ["JP", "US"],
    imageFileIds: [],
  },
  analyzedAt: "2026-11-09T14:20:18",
};

describe("조각비책 서버 변환", () => {
  it("입력은 화면 값으로, 0 과 미입력을 구분한다", () => {
    const analysis = analyze(detail);
    expect(analysis).toMatchObject({
      id: "15",
      status: "done",
      version: 3,
      analyzedAt: "11월 9일",
    });
    expect(analysis.draft).toMatchObject({
      goodsType: "keyring",
      genres: ["ORIGINAL_CHARACTER", "TRADITIONAL"],
      countries: ["JP", "US"],
      ageGroups: ["AGE_10S", "AGE_20S"],
      gender: undefined,
      cost: "5000",
      fixedCost: "0",
    });
    expect(
      analyze({ ...detail, input: { ...detail.input, fixedCost: null } }).draft.fixedCost,
    ).toBe("");
  });

  it("결과는 null 값을 그대로 두고 비슷한 굿즈는 3개까지", () => {
    const result = analyze(detail).result!;
    expect(result.markets[0]).toMatchObject({
      targetValue: 32.2,
      countryValue: null,
      level: "GOOD",
    });
    expect(result.culturalMotif).toBeUndefined();
    expect(result.pricing).toMatchObject({
      fixedCost: null,
      breakEvenQuantity: null,
      verdict: null,
    });
    expect(result.introTexts).toEqual({ ja: "月のうさぎ" });
    expect(result.similarProjects).toHaveLength(3);
    expect(result.evidence[0].compare).toEqual({ label: "일본 전체", value: 25.4 });
    expect(result.reportReferences).toEqual([]);
    expect(analyze(detail).prefill).toMatchObject({
      goodsType: "keyring",
      unitPrice: 12000,
    });
  });

  it("실패는 입력 거절과 시스템 실패로 나눈다", () => {
    const rejected = analyze({
      ...detail,
      status: "FAILED",
      failure: { code: "INPUT_REJECTED", reason: "OUT_OF_SCOPE", message: "범위 밖" },
    });
    expect(rejected.result).toBeUndefined();
    expect(rejected.failure).toEqual({
      kind: "input",
      code: "INPUT_REJECTED",
      reason: "OUT_OF_SCOPE",
      message: "범위 밖",
    });
    const timeout = analyze({
      ...detail,
      status: "FAILED",
      failure: { code: "AI_TIMEOUT", reason: null, message: "시간 초과" },
    });
    expect(timeout.failure?.kind).toBe("system");
  });

  it("필수 6개 · 가격 묶음 검증", () => {
    const draft = analyze(detail).draft;
    expect(filledGuideFields(draft)).toBe(6);
    expect(isGuideDraftReady({ ...draft, genres: [] })).toBe(false);
    expect(pricingError(draft)).toBeUndefined();
    expect(pricingError({ ...draft, price: "" })).toContain("모두 넣거나 모두 비워");
    expect(pricingError({ ...emptyGuideDraft(), fixedCost: "1000" })).toContain("판 제작비");
  });

  it("저장 본문은 비운 선택값을 null 로 보낸다", () => {
    expect(
      toGuideRequest({ ...emptyGuideDraft(), artworkTitle: " 달토끼 ", fixedCost: "0" }),
    ).toMatchObject({
      workTitle: "달토끼",
      goodsType: null,
      targetGender: null,
      productionCost: null,
      fixedCost: 0,
    });
  });

  it("목록 항목", () => {
    expect(
      toGuideListEntry({
        analysisId: 7,
        status: "ANALYZING",
        workTitle: "해태",
        goodsType: "STICKER",
        filledFieldCount: 6,
        totalFieldCount: 6,
        targetCountryCodes: ["PH"],
        contentGenres: ["TRADITIONAL"],
        updatedAt: "2026-11-30T10:00:00",
      }),
    ).toMatchObject({
      id: "7",
      status: "analyzing",
      goodsType: "sticker",
      filledCount: 6,
      updatedAt: "11월 30일",
    });
  });
});

describe("조각비책 실패 안내", () => {
  it("입력 거절은 다시 시도를 숨기고 사유별 문구", () => {
    expect(
      guideFailureCopy({
        kind: "input",
        code: "INPUT_REJECTED",
        reason: "OUT_OF_SCOPE",
        message: "",
      }),
    ).toMatchObject({
      retry: false,
      openShip: true,
      body: "지금 기획에는 적용할 수 있는 공공데이터가 부족해요",
    });
    expect(
      guideFailureCopy({
        kind: "input",
        code: "INPUT_REJECTED",
        reason: "UNSAFE",
        message: "다른 내용이 섞였어요",
      }),
    ).toMatchObject({ retry: false, body: "다른 내용이 섞였어요" });
    expect(guideFailureCopy({ kind: "system", code: "AI_TIMEOUT", message: "" }).retry).toBe(true);
  });
});

describe("조각비책 결과 문구", () => {
  const pricing = {
    productionCost: 8000,
    salePrice: 20000,
    fixedCost: 300000,
    minProductionQuantity: 100,
    breakEvenQuantity: 25,
    verdict: "ENOUGH" as const,
  };

  it("손익분기는 Notion 안내 문구로, 판 제작비가 없으면 계산하지 않는다", () => {
    const view = pricingView(pricing);
    expect(view.rows.at(-1)).toEqual({ label: "손익분기 수량", value: "25개", bold: true });
    expect(view.note).toContain(
      "25개 판매 시 고정비를 회수할 수 있어요. 최소 제작 수량은 100개예요",
    );
    const noFixed = pricingView({
      ...pricing,
      fixedCost: null,
      breakEvenQuantity: null,
      verdict: null,
    });
    expect(noFixed.note).toBe("판 제작비를 넣으면 손익분기 수량을 계산해요");
    expect(noFixed.rows.find((row) => row.label.startsWith("판 제작비"))?.value).toBe("입력 안 함");
    expect(pricingView({ ...pricing, fixedCost: 0, breakEvenQuantity: 0 }).rows[2].value).toBe(
      "₩0",
    );
    expect(pricingView({ ...pricing, verdict: "LOSS" }).warn).toBe(true);
  });

  it("근거 한 줄 · 막대 · 판매 문구 탭", () => {
    const result = analyze(detail).result!;
    expect(evidenceLine(result.evidence[0], result.sources)).toBe(
      "한국 캐릭터 경험률 32.2% · 일본 전체 25.4% · 2026 해외한류실태조사(2025년 기준) 78쪽",
    );
    expect(barRatio(null, "%", 0)).toBe(0);
    expect(barRatio(32.2, "%", 0)).toBeCloseTo(0.322);
    expect(introTabs(result)).toEqual(["ja"]);
    expect(inferredTargetNote(result)).toBeUndefined();
    expect(
      inferredTargetNote({
        ...result,
        appliedTarget: { ageGroups: ["AGE_10S", "AGE_20S"], inferred: true },
      }),
    ).toBe("타깃을 따로 고르지 않아 10·20대 대상으로 봤어요");
  });
});
