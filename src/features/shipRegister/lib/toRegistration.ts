import { GOODS_TO_SERVER } from "@/features/artistMode/lib/serverMap";
import type { ShipDraft } from "@/features/shipRegister/types";
import type { ProjectRegistration } from "@/shared/api/generated/model/projectRegistration";

// 등록 폼 → 등록 요청
export const toRegistration = (draft: ShipDraft, imageFileIds: number[]): ProjectRegistration => {
  // 비어 있는 언어는 보내지 않는다
  const intro = Object.fromEntries(
    Object.entries(draft.intro)
      .map(([lang, text]) => [lang, text.trim()])
      .filter(([, text]) => text),
  );
  const maxPerPerson = Number(draft.maxPerPerson);

  return {
    title: draft.title.trim(),
    goodsType: GOODS_TO_SERVER[draft.goodsType ?? "etc"],
    imageFileIds,
    unitPrice: Number(draft.price),
    goalAmount: Number(draft.targetAmount),
    maxQuantityPerPerson: maxPerPerson > 0 ? maxPerPerson : undefined,
    fundingEndDate: draft.deadline ?? "",
    // 날짜만 보낸다 (시간대 없음)
    expectedShippingDate: draft.shippingDate,
    shipCountryCodes: draft.countries,
    goodsInfo: {
      size: draft.size.trim(),
      material: draft.material.trim(),
      composition: draft.composition.trim(),
    },
    kStory: draft.kStory.trim(),
    introTexts: Object.keys(intro).length > 0 ? intro : undefined,
    sourceSurveyId: draft.source?.kind === "survey" ? Number(draft.source.surveyId) : undefined,
  };
};
