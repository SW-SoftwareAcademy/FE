import { daysLeftUntil, formatMonthDay } from "@/features/coproduction/lib/deadline";
import type { Survey, SurveySpec, SurveyStatus, SurveyTier } from "@/features/survey/types";
import type { ProjectListItem, SurveyDetail } from "@/shared/api/generated/model";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { tr } from "@/shared/i18n";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";
import { originalOf, translated } from "@/shared/lib/translation";

const STATUS_MAP: Record<NonNullable<SurveyDetail["status"]>, SurveyStatus> = {
  OPEN: "open",
  OPENED_AS_PROJECT: "opened",
  CANCELLED: "cancelled",
};

const labelOf = (code?: string) =>
  code && code in COUNTRY_LABEL ? COUNTRY_LABEL[code as CountryCode] : (code ?? "");

// 사양 · 배송 문구는 번역이 있으면 번역문만 보여 준다 (원문 보기 없음)
const toSpecs = (
  spec: SurveyDetail["spec"],
  translation: SurveyDetail["translation"],
): SurveySpec[] => {
  if (!spec) return [];
  const description = translated(translation, "specDescription", spec.description);
  const shipNote = translated(translation, "shipNote", spec.shipNote);
  const countries = (spec.shipCountryCodes ?? []).map((code) => tr(labelOf(code))).join(" · ");
  const shipping = [countries, shipNote].filter(Boolean).join("\n");

  return [
    { label: "사양", value: description ?? "" },
    {
      label: "1인 최대",
      value: spec.maxQuantityPerPerson ? tr("{{n}}개", { n: spec.maxQuantityPerPerson }) : "",
    },
    { label: "도착 가능 나라", value: shipping },
  ].filter((row) => row.value.length > 0);
};

export const toSurvey = (detail: SurveyDetail): Survey => {
  const tiers: SurveyTier[] = (detail.priceTiers ?? [])
    .map((tier) => ({
      minQuantity: tier.minQuantity ?? 0,
      price: tier.unitPrice ?? 0,
      priceText: formatPriceDisplay(
        detail.displayPriceTiers?.find((display) => display.minQuantity === tier.minQuantity)
          ?.unitPrice,
      ),
    }))
    .sort((a, b) => a.minQuantity - b.minQuantity);
  const image = resolveFileUrl(detail.imageUrls?.[0]) ?? "";
  const myCountry =
    detail.countryResponses?.find((country) => country.isMyCountry)?.countryCode ??
    detail.myResponse?.countryCode;

  return {
    id: String(detail.surveyId ?? ""),
    status: STATUS_MAP[detail.status ?? "OPEN"],
    closed: detail.status === "OPEN" && Boolean(detail.closed),
    artistId: String(detail.artist?.artistId ?? ""),
    artistName: detail.artist?.name ?? "",
    title: translated(detail.translation, "title", detail.title) ?? "",
    description: "",
    image,
    cardImage: image,
    deadlineDate: formatMonthDay(detail.deadline),
    dDay: daysLeftUntil(detail.deadline),
    baseRespondentCount: detail.respondentCount ?? 0,
    baseQuantity: detail.requestedQuantity ?? 0,
    myQuantity: detail.myResponse?.quantity ?? 0,
    // 구간이 없으면 지금 예상 단가 하나로 보여 준다
    tiers:
      tiers.length > 0
        ? tiers
        : [
            {
              minQuantity: 1,
              price: detail.estimatedUnitPrice ?? 0,
              priceText: formatPriceDisplay(detail.displayEstimatedUnitPrice),
            },
          ],
    countryResponses: (detail.countryResponses ?? []).map((country) => ({
      label: labelOf(country.countryCode),
      quantity: country.quantity ?? 0,
      isMine: country.isMyCountry ?? false,
    })),
    specs: toSpecs(detail.spec, detail.translation),
    maxPerPerson: detail.spec?.maxQuantityPerPerson || undefined,
    myCountryLabel: myCountry
      ? tr("{{country}} · 현재 내 위치", { country: tr(labelOf(myCountry)) })
      : tr("현재 내 위치"),
    proposerName: detail.sourceProposal?.proposerNickname,
    openedGoal: detail.result?.goalQuantity,
    openedProjectId: detail.result?.projectId ? String(detail.result.projectId) : undefined,
    artistMessage: translated(detail.translation, "artistMessage", detail.result?.artistMessage),
    artistMessageOriginal: originalOf(
      detail.translation,
      "artistMessage",
      detail.result?.artistMessage,
    ),
  };
};

// 공동제작 목록에 섞여 오는 수요조사 카드 (목록에는 구간·나라별 응답이 없다)
export const toSurveyFromListItem = (item: ProjectListItem): Survey => {
  const image = resolveFileUrl(item.thumbnailUrl) ?? "";

  return {
    id: String(item.surveyId ?? ""),
    status: "open",
    artistId: "",
    artistName: item.artistName ?? "",
    title: translated(item.translation, "title", item.title) ?? "",
    description: "",
    image,
    cardImage: image,
    deadlineDate: formatMonthDay(item.deadline),
    dDay: daysLeftUntil(item.deadline),
    baseRespondentCount: item.participantCount ?? 0,
    baseQuantity: item.currentQuantity ?? 0,
    myQuantity: 0,
    tiers: [
      {
        minQuantity: 1,
        price: item.unitPrice ?? 0,
        priceText: formatPriceDisplay(item.displayPrice),
      },
    ],
    countryResponses: [],
    specs: [],
    myCountryLabel: "",
  };
};
