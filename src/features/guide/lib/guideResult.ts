import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GoodsType } from "@/features/artist/types";
import type { GuideInput, GuideResult } from "@/features/guide/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import { COUNTRY_LABEL } from "@/shared/constants/country";

export const PLATE_COST = 150000;

export const REQUIRED_FIELD_COUNT = 5;

export const filledRequiredCount = (input: GuideInput) =>
  [
    input.artworkTitle.trim(),
    input.description.trim(),
    input.goodsType,
    input.concept.trim(),
    input.countries.length > 0,
  ].filter(Boolean).length;

export const isGuideInputReady = (input: GuideInput) =>
  filledRequiredCount(input) === REQUIRED_FIELD_COUNT;

export const emptyGuideInput = (): GuideInput => ({
  artworkTitle: "",
  description: "",
  concept: "",
  countries: [],
  cost: "",
  price: "",
  minQuantity: "",
});

const INTEREST: Record<ArrivalCountry, number> = { JP: 72, US: 58, PH: 64 };

const GOODS_JA: Record<GoodsType, string> = {
  keyring: "アクリルキーホルダー",
  sticker: "ステッカー",
  postcard: "ポストカード",
  acrylicStand: "アクリルスタンド",
  etc: "グッズ",
};

const GOODS_EN: Record<GoodsType, string> = {
  keyring: "acrylic keyring",
  sticker: "sticker set",
  postcard: "postcard set",
  acrylicStand: "acrylic stand",
  etc: "goods",
};

const REASON: Record<ArrivalCountry, string> = {
  JP: "한국 설화와 캐릭터 굿즈에 익숙하고 구매 경험이 많은 나라예요",
  US: "한국 콘텐츠 관심이 꾸준히 늘고 있고 이야기가 담긴 굿즈를 좋아하는 나라예요",
  PH: "한류 관심도가 높고 가볍게 모으는 굿즈가 잘 팔리는 나라예요",
};

const CONCEPT_TIP: Record<ArrivalCountry, string> = {
  JP: "파스텔 톤과 금박 포인트가 잘 맞아요",
  US: "배경 이야기를 한눈에 보여 주는 그림을 더해 주세요",
  PH: "밝은 색과 큼직한 캐릭터가 잘 맞아요",
};

const SIMILAR = [
  { title: "단청 문양 아크릴 키링 · 하린", price: 12000, result: "출항 · 32/30개", failed: false },
  { title: "까치 손거울 · 누리", price: 18000, result: "모집 실패 · 14/30개", failed: true },
  { title: "민화 호랑이 키링 · 다온", price: 10000, result: "출항 · 41/40개", failed: false },
];

export const formatAnalyzedAt = (date = new Date()) =>
  `${date.getMonth() + 1}월 ${date.getDate()}일`;

export const buildGuideResult = (
  input: GuideInput,
  analyzedAt = formatAnalyzedAt(),
): GuideResult => {
  const goodsType = input.goodsType ?? "etc";
  const goods = GOODS_TYPE_LABEL[goodsType];
  const countries = input.countries.length > 0 ? input.countries : (["JP"] as ArrivalCountry[]);
  const ranked = [...countries].sort((a, b) => INTEREST[b] - INTEREST[a]);
  const recommend = ranked[0];
  const others = ranked.slice(1).map((code) => COUNTRY_LABEL[code]);

  const cost = Number(input.cost);
  const price = Number(input.price);
  const minQuantity = Number(input.minQuantity);
  const breakEven = cost > 0 && price > cost ? Math.ceil(PLATE_COST / (price - cost)) : undefined;
  let quantityNote: string | undefined;
  if (breakEven && minQuantity > 0) {
    quantityNote =
      minQuantity >= breakEven
        ? `목표 ${minQuantity}개면 넉넉해요`
        : `목표 ${minQuantity}개는 손익분기 ${breakEven}개보다 적어요`;
  }

  return {
    analyzedAt,
    recommendCountry: recommend,
    recommendReason: `${REASON[recommend]}${others.length > 0 ? `. ${others.join("·")}은 소개 문구에 작품 이야기를 더하면 좋아요` : ""}`,
    analysis: `${input.artworkTitle}라는 이야기가 분명해서 ${goods} 굿즈로 강점이 있어요. ${input.concept ? `'${input.concept}' 콘셉트를 앞뒤 디자인에 고르게 살리는 걸 권해요` : "앞뒤 디자인에 이야기를 한 줄 넣는 걸 권해요"}`,
    interest: ranked.map((country) => ({ country, score: INTEREST[country] })),
    interestSource: "근거 · 해외한류실태조사 · 한국국제문화교류진흥원 · 2025",
    concept: ranked.map((code) => `${COUNTRY_LABEL[code]}: ${CONCEPT_TIP[code]}`).join(" · "),
    motif:
      "구름무늬와 달항아리 곡선을 테두리에 쓰면 이야기 분위기가 살아요. 색은 오방색 중 황색과 청색",
    motifSource: "근거 · 전통문양 데이터 · 문화체육관광부 · 2024",
    plateCost: PLATE_COST,
    breakEven,
    quantityNote,
    copy: {
      ko: `${input.artworkTitle}을(를) 담은 한국 ${goods}예요`,
      ja: `${input.artworkTitle}をモチーフにした韓国の${GOODS_JA[goodsType]}です`,
      en: `A Korean ${GOODS_EN[goodsType]} inspired by ${input.artworkTitle}`,
    },
    kStory: input.description,
    similar: SIMILAR,
  };
};
