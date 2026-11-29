import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GuideAnalysis } from "@/features/guide/types";
import type { GuidePlan } from "@/features/shipRegister/types";

// '이 기획으로 등록': 서버 projectPrefill(제목 · 굿즈 · 단가 · 나라)을 먼저 쓰고, 없으면 입력값으로.
// 사진은 prefill 에 없어(imageFileIds=[]) 등록 화면에서 받는다
export const toRegisterPlan = (analysis: GuideAnalysis): GuidePlan => {
  const { draft, prefill, result } = analysis;
  const goodsType = prefill?.goodsType ?? draft.goodsType ?? "etc";
  const price = prefill?.unitPrice || Number(draft.price) || 0;
  const minQuantity = Number(draft.minQuantity) || 0;

  return {
    id: analysis.id,
    artworkTitle: draft.artworkTitle,
    goodsType,
    analyzedAt: analysis.analyzedAt ?? "",
    countries: prefill?.countries.length ? prefill.countries : draft.countries,
    title: prefill?.title || `${draft.artworkTitle} ${GOODS_TYPE_LABEL[goodsType]}`,
    price,
    targetAmount: price * minQuantity,
    breakEven: result?.pricing?.breakEvenQuantity ?? 0,
    kStory: draft.description,
    intro: { ko: "", ja: result?.introTexts.ja ?? "", en: result?.introTexts.en ?? "" },
  };
};
