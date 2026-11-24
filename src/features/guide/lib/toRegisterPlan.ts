import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GuideRecord } from "@/features/guide/types";
import type { GuidePlan } from "@/features/shipRegister/types";
import { COUNTRY_LABEL } from "@/shared/constants/country";

export const toRegisterPlan = (record: GuideRecord): GuidePlan => {
  const { input, result } = record;
  const goodsType = input.goodsType ?? "etc";
  const price = Number(input.price) || 0;
  const minQuantity = Number(input.minQuantity) || 0;
  const recommend = result?.recommendCountry ?? input.countries[0];

  return {
    id: record.id,
    artworkTitle: input.artworkTitle,
    goodsType,
    analyzedAt: result?.analyzedAt ?? record.updatedAt,
    countries: input.countries,
    recommendation: recommend
      ? `추천 ${COUNTRY_LABEL[recommend]}${input.countries.length > 1 ? " 먼저" : ""}`
      : "",
    title: `${input.artworkTitle} ${GOODS_TYPE_LABEL[goodsType]}`,
    price,
    targetAmount: price * minQuantity,
    breakEven: result?.breakEven ?? 0,
    kStory: result?.kStory ?? input.description,
    intro: result?.copy ?? { ko: "", ja: "", en: "" },
  };
};
