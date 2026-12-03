import { openableSummary } from "@/features/artistSurvey/lib/surveyResult";
import type { ArtistSurvey } from "@/features/artistSurvey/types";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import type {
  ArrivalCountry,
  GuidePlan,
  ShipDraft,
  ShipDraftErrorKey,
  ShipDraftErrors,
} from "@/features/shipRegister/types";
import { registerPaymentDueKey, shippingDateError } from "@/features/shipRegister/lib/shippingDate";
import { tr } from "@/shared/i18n";

// 제목은 100자까지 (서버 검증과 같음)
const TITLE_MAX = 100;

export const ERROR_ORDER: ShipDraftErrorKey[] = [
  "photos",
  "title",
  "goodsType",
  "price",
  "targetAmount",
  "deadline",
  "shippingDate",
  "countries",
  "goodsInfo",
  "kStory",
];

export const emptyShipDraft = (): ShipDraft => ({
  photos: [],
  title: "",
  price: "",
  targetAmount: "",
  maxPerPerson: "",
  countries: [],
  size: "",
  material: "",
  composition: "",
  kStory: "",
  intro: { ko: "", ja: "", en: "" },
  filled: [],
});

export const validateShipDraft = (draft: ShipDraft): ShipDraftErrors => {
  const errors: ShipDraftErrors = {};
  if (draft.photos.length === 0) errors.photos = "사진을 1장 이상 올려 주세요";
  if (!draft.title.trim()) errors.title = "굿즈 이름을 입력해 주세요";
  else if (draft.title.trim().length > TITLE_MAX) {
    errors.title = tr("굿즈 이름은 {{n}}자까지 입력할 수 있어요", { n: TITLE_MAX });
  }
  if (!draft.goodsType) errors.goodsType = "굿즈 종류를 골라 주세요";
  if (!Number(draft.price)) errors.price = "단가를 입력해 주세요";
  if (!Number(draft.targetAmount)) errors.targetAmount = "목표 금액을 입력해 주세요";
  else if (Number(draft.price) && Number(draft.targetAmount) < Number(draft.price)) {
    errors.targetAmount = "목표 금액은 단가보다 커야 해요";
  }
  if (!draft.deadline) errors.deadline = "모집 마감일을 골라 주세요";
  const shippingError = shippingDateError(
    draft.shippingDate,
    draft.deadline ? registerPaymentDueKey(draft.deadline) : undefined,
  );
  if (shippingError) errors.shippingDate = shippingError;
  if (draft.countries.length === 0) errors.countries = "도착 가능 나라를 1개 이상 골라 주세요";
  if (!draft.size.trim() || !draft.material.trim() || !draft.composition.trim()) {
    errors.goodsInfo = "크기 · 소재 · 구성을 모두 입력해 주세요";
  }
  if (!draft.kStory.trim()) errors.kStory = "K-Story를 입력해 주세요";
  return errors;
};

export const isShipDraftDirty = (draft: ShipDraft, initial: ShipDraft) =>
  JSON.stringify(draft) !== JSON.stringify(initial);

export const targetHint = (draft: ShipDraft) => {
  const price = Number(draft.price);
  const target = Number(draft.targetAmount);
  if (!price || !target) return [tr("단가와 목표 금액을 넣으면 몇 개쯤 모이는지 알려줘요")];

  const quantity = Math.ceil(target / price);
  let first = tr("단가 {{price}} 기준 약 {{n}}개예요", {
    price: `₩${price.toLocaleString("ko-KR")}`,
    n: quantity,
  });
  if (draft.source?.kind === "guide" && draft.source.breakEven > 0) {
    const { breakEven } = draft.source;
    first +=
      quantity >= breakEven
        ? tr(" · 비책 손익분기 {{n}}개보다 넉넉해요", { n: breakEven })
        : tr(" · 비책 손익분기 {{n}}개보다 적어요", { n: breakEven });
  }
  const max = Number(draft.maxPerPerson);
  if (!max) return [first];
  return [
    first,
    tr("1인 최대 {{max}}개라 적어도 {{people}}명이 모이면 달성해요", {
      max,
      people: Math.ceil(quantity / max),
    }),
  ];
};

export const draftFromPlan = (base: ShipDraft, plan: GuidePlan): ShipDraft => ({
  ...base,
  title: plan.title,
  goodsType: plan.goodsType,
  price: plan.price ? String(plan.price) : "",
  targetAmount: plan.targetAmount ? String(plan.targetAmount) : "",
  countries: plan.countries,
  kStory: plan.kStory,
  intro: plan.intro,
  source: { kind: "guide", planId: plan.id, breakEven: plan.breakEven },
  filled: ["title", "goodsType", "price", "targetAmount", "countries", "kStory", "intro"],
});

export const draftFromSurvey = (survey: ArtistSurvey): ShipDraft => {
  const summary = openableSummary(survey);
  const quantity = summary?.quantity ?? 0;
  const countries = survey.responses
    .map((item) => item.country)
    .filter((code): code is ArrivalCountry => code === "JP" || code === "US" || code === "PH");
  const openable = summary
    ? countries.filter((code) => summary.countryCodes.includes(code))
    : countries;

  return {
    ...emptyShipDraft(),
    // 수요조사 사진은 서버에 이미 있어 fileId 를 그대로 쓴다
    photos: survey.imageFiles.map((image) => image.uri),
    photoFileIds: Object.fromEntries(survey.imageFiles.map((image) => [image.uri, image.fileId])),
    title: survey.title,
    goodsType: survey.goodsType,
    price: String(getCurrentPrice(survey.tiers, quantity)),
    targetAmount: String(survey.targetAmount),
    maxPerPerson: String(survey.maxPerPerson),
    countries: openable,
    source: { kind: "survey", surveyId: survey.id },
    filled: ["title", "goodsType", "price", "targetAmount", "maxPerPerson", "countries"],
  };
};
