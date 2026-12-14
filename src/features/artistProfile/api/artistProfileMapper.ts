import { toArtistGenres } from "@/features/artist/api/artistMapper";
import type {
  ArtistReviewDto,
  ArtistReviewSummaryDto,
  ReviewRatingSummaryDto,
} from "@/features/artistProfile/api/reviewDto";
import type {
  ArtistPost,
  ArtistProfileView,
  ArtistReview,
  ArtistShip,
  ReviewScore,
  ReviewScoreKey,
  ReviewSummary,
  ShipStatus,
} from "@/features/artistProfile/types";
import type { Survey } from "@/features/survey/types";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import type {
  ArtistBoatItem,
  ArtistProfileResponse as ArtistProfileDto,
  ArtistProjectBoat,
  ArtistSurveyBoat,
  PostView,
} from "@/shared/api/generated/model";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import {
  daysUntil,
  formatDotDate,
  formatDotMonth,
  formatMonthDay,
  toIsoDate,
} from "@/shared/lib/deadline";
import { tr } from "@/shared/i18n";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";
import { originalOf, translated } from "@/shared/lib/translation";

const toImage = (url?: string | null) => resolveFileUrl(url) ?? "";

export const toArtistProfileView = (dto: ArtistProfileDto): ArtistProfileView => {
  const { discord, kakaoOpenChat } = dto.channels ?? {};
  const translation = dto.translation;
  const introduction = translated(translation, "introduction", dto.introduction) ?? "";

  return {
    artist: {
      id: String(dto.artistId ?? ""),
      name: dto.name ?? "",
      romanizedName: dto.romanizedName ?? "",
      bio: introduction,
      avatar: toImage(dto.profileImageUrl),
      followerCount: dto.followerCount ?? 0,
      // 프로필 응답에는 진행 중인 배 수·작품 미리보기가 없다 (프로필 화면에서 쓰지 않음)
      activeShipCount: 0,
      works: [],
      verified: dto.verified ?? false,
      genres: toArtistGenres(dto.genres),
      following: dto.following,
    },
    coverImage: toImage(dto.coverImageUrl),
    about: {
      introduction,
      introductionOriginal: originalOf(translation, "introduction", dto.introduction),
      worldview: translated(translation, "worldview", dto.worldview) ?? "",
      worldviewOriginal: originalOf(translation, "worldview", dto.worldview),
      // 캐릭터 설명 키는 순번대로 characters.0.description
      keywords: (dto.characters ?? []).map((character, index) => ({
        title: character.name ?? "",
        description:
          translated(translation, `characters.${index}.description`, character.description) ?? "",
        descriptionOriginal: originalOf(
          translation,
          `characters.${index}.description`,
          character.description,
        ),
      })),
    },
    channels: {
      discord: discord?.url
        ? { type: "discord", url: discord.url, memberCount: discord.memberCount ?? 0 }
        : undefined,
      openChat: kakaoOpenChat?.url
        ? { type: "openChat", url: kakaoOpenChat.url, memberCount: kakaoOpenChat.memberCount ?? 0 }
        : undefined,
    },
    followNotification: dto.followNotification
      ? {
          newShip: dto.followNotification.newProject ?? true,
          production: dto.followNotification.productionUpdate ?? true,
        }
      : undefined,
  };
};

export const toArtistPost = (post: PostView): ArtistPost => ({
  id: String(post.postId ?? ""),
  createdAt: toIsoDate(post.createdAt),
  images: (post.imageUrls ?? []).flatMap((url) => resolveFileUrl(url) ?? []),
  content: translated(post.translation, "content", post.content) ?? "",
  contentOriginal: originalOf(post.translation, "content", post.content),
  likeCount: post.likeCount ?? 0,
  commentCount: post.commentCount ?? 0,
  liked: post.liked,
});

// 공동제작 상태 → 프로필 배 탭 상태 (실패·내려간 배는 보이지 않는다)
const SHIP_STATUS: Partial<Record<NonNullable<ArtistProjectBoat["status"]>, ShipStatus>> = {
  RECRUITING: "recruiting",
  PAYMENT: "paying",
  PRODUCTION: "producing",
  SHIPPED: "shipped",
};

const deadlineLabel = (deadline?: string) => {
  const dDay = daysUntil(deadline);
  if (dDay === undefined) return "";

  return dDay >= 0
    ? tr("마감 {{date}} · D-{{dDay}}", { date: formatMonthDay(deadline), dDay })
    : tr("마감 {{date}}", { date: formatMonthDay(deadline) });
};

const countryLabel = (codes: string[]) =>
  codes
    .map((code) =>
      COUNTRY_LABEL[code as CountryCode] ? tr(COUNTRY_LABEL[code as CountryCode]) : code,
    )
    .join("·");

const toArtistShip = (boat: ArtistProjectBoat): ArtistShip | undefined => {
  const status = boat.status ? SHIP_STATUS[boat.status] : undefined;
  if (!status) return undefined;

  const codes = boat.shipCountryCodes ?? [];
  const currentQuantity = boat.currentQuantity ?? 0;

  return {
    id: String(boat.projectId ?? ""),
    status,
    title: translated(boat.translation, "title", boat.title) ?? "",
    image: toImage(boat.thumbnailUrl),
    deadlineLabel: deadlineLabel(boat.deadline),
    price: boat.unitPrice ?? 0,
    goalQuantity: boat.goalQuantity ?? 0,
    currentQuantity,
    goalAmount: boat.goalAmount ?? undefined,
    fundedAmount: boat.fundedAmount ?? undefined,
    priceText: formatPriceDisplay(boat.displayUnitPrice),
    goalText: formatPriceDisplay(boat.displayGoalAmount),
    fundedText: formatPriceDisplay(boat.displayFundedAmount),
    achievementRate: boat.achievementRate ?? undefined,
    countryLabel: countryLabel(codes),
    shipCount: codes.length,
    boardingNumber: boat.myParticipation?.boardingNumber,
    // 지난 배: 발송일(없으면 출항일), 둘 다 없으면 예전처럼 모집 마감 달
    departedLabel:
      status === "shipped"
        ? boat.lastShippedAt || boat.departedAt
          ? tr(boat.lastShippedAt ? "{{n}}개 · {{date}} 발송" : "{{n}}개 · {{date}} 출항", {
              n: currentQuantity,
              date: formatDotDate(boat.lastShippedAt || boat.departedAt),
            })
          : tr("{{n}}개 · {{date}} 모집 마감", {
              n: currentQuantity,
              date: formatDotMonth(boat.deadline),
            })
        : undefined,
  };
};

const toArtistSurvey = (boat: ArtistSurveyBoat, artistId: string, artistName: string): Survey => {
  const tiers = (boat.priceTiers ?? []).map((tier) => ({
    minQuantity: tier.minQuantity ?? 0,
    price: tier.unitPrice ?? 0,
    priceText: formatPriceDisplay(
      boat.displayPriceTiers?.find((display) => display.minQuantity === tier.minQuantity)
        ?.unitPrice,
    ),
  }));

  return {
    id: String(boat.surveyId ?? ""),
    status: "open",
    artistId,
    artistName,
    title: translated(boat.translation, "title", boat.title) ?? "",
    description: boat.description ?? "",
    image: toImage(boat.thumbnailUrl),
    cardImage: toImage(boat.thumbnailUrl),
    deadlineDate: formatMonthDay(boat.deadline),
    dDay: Math.max(0, daysUntil(boat.deadline) ?? 0),
    baseRespondentCount: boat.respondentCount ?? 0,
    baseQuantity: boat.requestedQuantity ?? 0,
    // 구간이 없으면 예상 단가 하나로 (카드의 현재 단가 계산에 최소 한 구간이 필요)
    tiers:
      tiers.length > 0
        ? tiers
        : [
            {
              minQuantity: 1,
              price: boat.estimatedUnitPrice ?? 0,
              priceText: formatPriceDisplay(boat.displayEstimatedUnitPrice),
            },
          ],
    // 아래는 수요조사 상세에서만 쓰는 값이라 프로필 응답에는 없다
    countryResponses: [],
    specs: [],
    maxPerPerson: 0,
    myCountryLabel: "",
  };
};

const isSurveyBoat = (boat: ArtistBoatItem): boat is ArtistSurveyBoat => boat.type === "SURVEY";

export const toArtistBoats = (boats: ArtistBoatItem[], artistId: string, artistName: string) => ({
  ships: boats.flatMap((boat) => (isSurveyBoat(boat) ? [] : (toArtistShip(boat) ?? []))),
  surveys: boats.flatMap((boat) =>
    isSurveyBoat(boat) ? [toArtistSurvey(boat, artistId, artistName)] : [],
  ),
});

const SCORE_LABEL: Record<ReviewScoreKey, string> = {
  goods: "굿즈",
  schedule: "일정 준수",
  communication: "소통",
};

const SCORE_KEYS = Object.keys(SCORE_LABEL) as ReviewScoreKey[];

export const toReviewSummary = (summary?: ArtistReviewSummaryDto): ReviewSummary => ({
  totalCount: summary?.totalCount ?? 0,
  scores: SCORE_KEYS.flatMap((key): ReviewScore[] => {
    const rating: ReviewRatingSummaryDto | undefined = summary?.[key];
    if (!rating?.topLabel) return [];

    return [
      { key, label: SCORE_LABEL[key], value: rating.topLabel, percent: rating.topRatio ?? 0 },
    ];
  }),
});

export const toArtistReview = (review: ArtistReviewDto): ArtistReview => ({
  id: String(review.reviewId ?? ""),
  nickname: review.reviewer?.nickname ?? "",
  boardedCount: review.reviewer?.participationCount ?? 0,
  reviewCount: review.reviewer?.reviewCount ?? 0,
  scores: SCORE_KEYS.flatMap((key) => {
    const value = review.ratings?.[key];
    return value ? [{ label: SCORE_LABEL[key], value }] : [];
  }),
  content: translated(review.translation, "content", review.content) ?? "",
  contentOriginal: originalOf(review.translation, "content", review.content),
  goodsTitle: translated(review.project?.translation, "title", review.project?.title) ?? "",
  goodsImage: toImage(review.project?.thumbnailUrl),
  createdAt: formatDotDate(review.createdAt),
  helpfulCount: review.helpfulCount ?? 0,
  helpful: review.helpful,
  photos: review.imageUrls?.length ? review.imageUrls : undefined,
});
