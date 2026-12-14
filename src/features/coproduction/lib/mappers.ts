import {
  daysLeftUntil,
  formatDotDate,
  formatFullDate,
  formatMonth,
  formatMonthDay,
  formatShortDotDate,
  remainingLabel,
} from "@/features/coproduction/lib/deadline";
import type {
  ClosedReason,
  CoproductionDetail,
  CoproductionStatus,
  CoproductionSummary,
  CoproductionTier,
  Inquiry,
  NaruterItem,
  ShippingCountry,
} from "@/features/coproduction/types";
import { toSurveyFromListItem } from "@/features/survey/lib/mappers";
import type {
  ProjectDetailResponseArtistSummary as ArtistSummary,
  ProjectDetailResponseDisplayPriceTier as DisplayPriceTier,
  ProjectPriceTier as PriceTier,
  ProjectDetailResponse,
  ProjectInquiryItem,
  ProjectListItem,
  ProjectDetailResponseShippingCountry as ServerShippingCountry,
} from "@/shared/api/generated/model";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { countryName } from "@/shared/lib/countryName";
import { formatWon } from "@/shared/lib/currency";
import { formatPriceDisplay, formatPriceLeft, formatPriceTimes } from "@/shared/lib/priceDisplay";
import { toIsoDate } from "@/shared/lib/deadline";
import { tr } from "@/shared/i18n";
import { originalOf, translated } from "@/shared/lib/translation";

type ServerProjectStatus = NonNullable<ProjectListItem["status"]>;

// Swagger 의 Answer 는 작가 답변 등록 요청 타입이라 Notion 명세의 조회 응답 형태로 따로 둔다
interface InquiryAnswer {
  artistName?: string;
  content?: string;
  answeredAt?: string;
}

const STATUS_MAP: Partial<Record<ServerProjectStatus, CoproductionStatus>> = {
  RECRUITING: "recruiting",
  PAYMENT: "paying",
  PAYMENT_COMPLETE: "paid",
  PRODUCTION: "producing",
  PRODUCTION_COMPLETE: "made",
  SHIPPED: "shipped",
};

const isCountryCode = (code?: string): code is CountryCode =>
  code !== undefined && code in COUNTRY_LABEL && code !== "ALL";

// 공통 나라 이름 변환 (서버 국가 목록 → 앱 사전 → 코드)
export const countryLabel = (code?: string) => countryName(code);

// failure.reason 은 GOAL_NOT_REACHED(목표 미달) / PAYMENT_INCOMPLETE(결제 미달) 두 값이다
const FAILURE_REASON: Record<string, ClosedReason> = {
  GOAL_NOT_REACHED: "underTarget",
  PAYMENT_INCOMPLETE: "unpaid",
};

// 사유 없는 CLOSED 는 결제가 끝난 배를 결제하지 않은 사람이 볼 때다
const toClosedReason = (
  status: ServerProjectStatus | undefined,
  failureReason?: string,
): ClosedReason | undefined => {
  if (status === "TAKEN_DOWN") return "removed";
  if (failureReason) return FAILURE_REASON[failureReason] ?? "underTarget";
  if (status === "CLOSED") return "ended";

  return undefined;
};

const toImage = (url?: string | null) => resolveFileUrl(url) ?? "";

export const toCoproductionSummary = (item: ProjectListItem): CoproductionSummary => {
  const status = STATUS_MAP[item.status ?? "RECRUITING"] ?? "recruiting";
  const deadline = status === "paying" ? item.paymentDeadline : item.deadline;
  const goalQuantity =
    item.unitPrice && item.goalAmount ? Math.ceil(item.goalAmount / item.unitPrice) : 0;

  return {
    id: String(item.projectId ?? ""),
    status,
    title: translated(item.translation, "title", item.title) ?? "",
    artistId: item.artistId ? String(item.artistId) : "",
    artistName: item.artistName ?? "",
    image: toImage(item.thumbnailUrl),
    imageFit: "cover",
    price: item.unitPrice ?? 0,
    priceText: formatPriceDisplay(item.displayPrice),
    currentQuantity: item.currentQuantity ?? 0,
    goalQuantity,
    fundedAmount: item.fundedAmount ?? undefined,
    goalAmount: item.goalAmount ?? undefined,
    fundedText: formatPriceDisplay(item.displayFundedAmount),
    goalText: formatPriceDisplay(item.displayGoalAmount),
    achievementRate: item.achievementRate ?? undefined,
    daysLeft: daysLeftUntil(deadline),
    remainingLabel: remainingLabel(deadline),
    paidPeople: item.paidCount ?? undefined,
    totalPeople: item.participantCount ?? undefined,
    shipLabel: item.expectedShippingText ?? undefined,
    // 서버 등록 시각 (시간대 없는 KST → ISO)
    createdAt: toIsoDate(item.createdAt),
    closed: toClosedReason(item.status),
  };
};

export const toNaruterItem = (item: ProjectListItem): NaruterItem =>
  item.type === "SURVEY"
    ? { kind: "survey", data: toSurveyFromListItem(item) }
    : { kind: "coproduction", data: toCoproductionSummary(item) };

// 공동제작 단가 구간 시작 수량 (fromQuantity)
const tierMin = (tier: PriceTier) => tier.fromQuantity ?? 0;

const toTiers = (
  tiers: PriceTier[] = [],
  displayTiers: DisplayPriceTier[] = [],
): CoproductionTier[] => {
  const sorted = [...tiers].sort((a, b) => tierMin(a) - tierMin(b));
  // 단가 구간이 하나뿐이면 구간 막대를 보여 주지 않는다
  if (sorted.length < 2) return [];

  return sorted.map((tier, index) => ({
    label:
      index === 0
        ? tr("{{n}}개까지", { n: tierMin(sorted[1]) - 1 })
        : tr("{{n}}개부터", { n: tierMin(tier) }),
    price: tier.unitPrice ?? 0,
    priceText: formatPriceDisplay(
      displayTiers.find((display) => display.fromQuantity === tier.fromQuantity)?.unitPrice,
    ),
    minQuantity: index === 0 ? 0 : tierMin(tier),
  }));
};

const toShippingCountry = (
  country: ServerShippingCountry,
  myQuantity: number,
): ShippingCountry => ({
  code: (country.countryCode ?? "ALL") as CountryCode,
  label: countryLabel(country.countryCode),
  peopleCount: country.participantCount ?? 0,
  quantity: country.quantity ?? 0,
  perUnitFee: country.feePerUnit ?? 0,
  perUnitFeeText: formatPriceDisplay(country.displayFeePerUnit),
  myShareText: country.isMyCountry
    ? formatPriceTimes(country.displayFeePerUnit, myQuantity)
    : undefined,
  // 상세에는 현재 개당 배송비만 있어 구간을 하나로 둔다
  feeTiers: [{ minQuantity: 0, fee: country.feePerUnit ?? 0 }],
  domesticFee: 0,
  isMine: country.isMyCountry ?? false,
});

const shippingSummaryOf = (countries: ShippingCountry[]) => {
  const mine = countries.find((country) => country.isMine);
  if (mine) {
    return tr("{{country}} 배 · 개당 {{fee}}", {
      country: tr(mine.label),
      fee: mine.perUnitFeeText ?? formatWon(mine.perUnitFee),
    });
  }
  if (countries.length === 0) return "";
  const lowest = countries.reduce((min, country) =>
    country.perUnitFee < min.perUnitFee ? country : min,
  );

  return tr("{{n}}개 나라 · 개당 {{fee}}부터", {
    n: countries.length,
    fee: lowest.perUnitFeeText ?? formatWon(lowest.perUnitFee),
  });
};

const paidStatuses = new Set(["DEPARTURE_PENDING", "PRODUCTION", "SHIPPED"]);

export const toCoproductionDetail = (detail: ProjectDetailResponse): CoproductionDetail => {
  const status = STATUS_MAP[detail.status ?? "RECRUITING"] ?? "recruiting";
  const recruitment = detail.recruitment ?? {};
  const schedule = detail.schedule ?? {};
  const progress = detail.paymentProgress;
  const participation = detail.myParticipation;
  const isWaiting = participation?.type === "WAITING";
  const deadline = status === "paying" ? progress?.paymentDeadline : recruitment.deadline;
  const countries = (detail.shipping?.countries ?? []).map((country) =>
    toShippingCountry(country, participation?.quantity ?? 0),
  );
  const images = (detail.imageUrls ?? []).map(toImage).filter(Boolean);
  const translation = detail.translation;
  // 사양 문구는 번역이 있으면 번역문만 보여 준다 (원문 보기 없음)
  const goodsRaw = detail.goodsInfo ?? {};
  const goods = {
    summary: translated(translation, "goodsSummary", goodsRaw.summary),
    size: translated(translation, "goodsSize", goodsRaw.size),
    material: translated(translation, "goodsMaterial", goodsRaw.material),
    composition: translated(translation, "goodsComposition", goodsRaw.composition),
  };
  const goodsInfo = [
    { label: "크기", value: goods.size },
    { label: "소재", value: goods.material },
    { label: "구성", value: goods.composition },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));
  const fundingStart = formatDotDate(schedule.fundingStartDate);
  const fundingEnd = formatShortDotDate(schedule.fundingEndDate);
  const paymentDate = formatMonthDay(schedule.paymentDate);
  const shipMonth = formatMonth(schedule.expectedShippingDate);
  const artist: ArtistSummary = detail.artist ?? {};
  const failure = detail.failure;
  const goalLabel =
    recruitment.goalAmount !== undefined
      ? tr("목표 금액 {{amount}}", {
          amount:
            formatPriceDisplay(recruitment.displayGoalAmount) ?? formatWon(recruitment.goalAmount),
        })
      : tr("{{n}}개", { n: recruitment.goalQuantity ?? 0 });

  return {
    id: String(detail.projectId ?? ""),
    status,
    title: translated(translation, "title", detail.title) ?? "",
    artistId: String(artist.artistId ?? ""),
    artistName: artist.name ?? "",
    artistAvatar: resolveFileUrl(artist.profileImageUrl),
    artistVerified: artist.verified,
    artistFollowing: artist.following,
    image: images[0] ?? "",
    imageFit: "cover",
    price: detail.unitPrice ?? 0,
    priceText: formatPriceDisplay(detail.displayPrice),
    currentQuantity: recruitment.currentQuantity ?? failure?.currentQuantity ?? 0,
    goalQuantity: recruitment.goalQuantity ?? failure?.goalQuantity ?? 0,
    fundedAmount: recruitment.fundedAmount ?? undefined,
    goalAmount: recruitment.goalAmount ?? undefined,
    fundedText: formatPriceDisplay(recruitment.displayFundedAmount),
    goalText: formatPriceDisplay(recruitment.displayGoalAmount),
    leftText: formatPriceLeft(recruitment.displayGoalAmount, recruitment.displayFundedAmount),
    achievementRate: recruitment.achievementRate ?? undefined,
    daysLeft: daysLeftUntil(deadline),
    remainingLabel: remainingLabel(deadline),
    paidPeople: progress?.paidCount ?? failure?.paidCount ?? undefined,
    totalPeople: progress?.participantCount ?? failure?.participantCount ?? undefined,
    shipLabel: shipMonth ? tr("{{month}} 발송 예정", { month: shipMonth }) : undefined,
    createdAt: schedule.fundingStartDate ?? "",
    closed: toClosedReason(detail.status, failure?.reason),
    myRefundAmount: failure?.myRefundAmount ?? undefined,
    refundStatus: detail.refundStatus ?? undefined,
    images: images.length > 0 ? images : [""],
    participantCount: recruitment.participantCount ?? 0,
    maxPerPerson: detail.maxQuantityPerPerson ?? 1,
    tiers: toTiers(detail.priceTiers, detail.displayPriceTiers),
    arrivalCountries: countries.map((country) => country.code).filter(isCountryCode),
    shippableToMe: detail.shipping?.shippableToMyCountry,
    shippingSummary: shippingSummaryOf(countries),
    shippingDescription:
      countries.length > 0
        ? tr("{{countries}} 주문을 합쳐 {{goal}}이 모이면 출항해요 · 지금 {{n}}개", {
            countries: countries.map((country) => tr(country.label)).join("·"),
            goal: goalLabel,
            n: recruitment.currentQuantity ?? 0,
          })
        : "",
    shippingCountries: countries,
    shippingNotes: detail.shipping?.dutiesIncluded
      ? "관세·세금이 포함된 금액이라 받을 때 추가 비용이 없어요"
      : "",
    fundingPeriod: fundingStart && fundingEnd ? `${fundingStart} ~ ${fundingEnd}` : "",
    paymentSummary: paymentDate
      ? tr("목표 달성 시 {{date}} 결제", { date: paymentDate })
      : "목표 달성 시 결제",
    paymentNotes: "목표 금액을 넘겨도 마감까지 탑승할 수 있어요",
    shipStartDate: formatFullDate(schedule.expectedShippingDate) || "미정",
    goodsSummary: goods.summary ?? goods.size ?? "",
    goodsInfo,
    kStory: {
      title: "이 굿즈에 담긴 한국 이야기",
      body: translated(translation, "kStory", detail.kStory) ?? "",
      bodyOriginal: originalOf(translation, "kStory", detail.kStory),
    },
    likeCount: detail.likeCount ?? 0,
    liked: detail.liked ?? false,
    shareCount: detail.shareCount ?? undefined,
    inquiryCount: detail.inquiryCount ?? 0,
    participationId:
      participation?.participationId !== undefined
        ? String(participation.participationId)
        : undefined,
    boardingNumber: isWaiting ? undefined : participation?.boardingNumber,
    myQuantity: participation?.quantity,
    waitingCount: detail.waitingCount ?? undefined,
    waitNumber: isWaiting ? participation?.waitingNumber : undefined,
    myPaid: participation?.status ? paidStatuses.has(participation.status) : undefined,
    // 서버 상세에는 후기가 없다. 후기 탭은 작가 후기 API 를 projectId 로 걸러 따로 불러온다
    reviewSummary: { totalCount: 0, scores: [] },
    reviews: [],
    inquiries: [],
  };
};

export const toInquiry = (item: ProjectInquiryItem, artistName: string): Inquiry => {
  const answer = item.answer as InquiryAnswer | undefined;
  const translation = item.translation;

  return {
    id: String(item.inquiryId ?? ""),
    answered: item.status === "ANSWERED",
    // 비밀 문의도 작성자 본인에게는 본문이 온다
    secret: Boolean(item.secret) && !item.content,
    question: translated(translation, "content", item.content) ?? "",
    questionOriginal: originalOf(translation, "content", item.content),
    author: item.writerNickname ?? "",
    createdAt: formatMonthDay(item.createdAt),
    answer: answer?.content
      ? {
          author: tr("{{name}} 작가", { name: answer.artistName || artistName }),
          createdAt: formatMonthDay(answer.answeredAt),
          text: translated(translation, "answerContent", answer.content),
          textOriginal: originalOf(translation, "answerContent", answer.content),
        }
      : undefined,
  };
};
