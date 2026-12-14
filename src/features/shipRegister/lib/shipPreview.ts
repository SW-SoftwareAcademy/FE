import { ARTIST_BY_ID } from "@/features/artist/api/artistMock";
import { COPRODUCTIONS } from "@/features/coproduction/api/coproductionMock";
import { formatFullDate } from "@/features/coproduction/lib/deadline";
import type { CoproductionDetail } from "@/features/coproduction/types";
import { fromDateKey, toDateKey } from "@/shared/components/ui/DatePickerSheet";
import type { ShipDraft } from "@/features/shipRegister/types";
import { tr } from "@/shared/i18n";
import { daysUntil } from "@/shared/lib/deadline";

const PREVIEW_ARTIST_ID = "harin";

const formatShort = (key: string) => {
  const date = fromDateKey(key);
  return `${date.getMonth() + 1}.${String(date.getDate()).padStart(2, "0")}`;
};

export const draftToPreview = (draft: ShipDraft, artistName: string): CoproductionDetail => {
  const template = COPRODUCTIONS[0];
  const price = Number(draft.price) || 0;
  const target = Number(draft.targetAmount) || 0;
  const today = toDateKey(new Date());
  const deadline = draft.deadline ?? today;
  // 공통 D-day 계산 (KST 달력 날짜 차이)
  const daysLeft = Math.max(0, daysUntil(deadline) ?? 0);
  const image = draft.photos[0] ?? template.image;
  const goodsInfo = [
    { label: tr("크기"), value: draft.size || "-" },
    { label: tr("소재"), value: draft.material || "-" },
    { label: tr("구성"), value: draft.composition || "-" },
  ];

  return {
    ...template,
    id: "preview",
    status: "recruiting",
    title: draft.title || tr("굿즈 이름"),
    artistId: ARTIST_BY_ID[PREVIEW_ARTIST_ID] ? PREVIEW_ARTIST_ID : template.artistId,
    artistName,
    image,
    imageFit: "cover",
    images: draft.photos.length > 0 ? draft.photos : [image],
    price,
    currentQuantity: 0,
    goalQuantity: price > 0 ? Math.ceil(target / price) : 0,
    participantCount: 0,
    daysLeft,
    remainingLabel: tr("{{n}}일", { n: daysLeft }),
    createdAt: today,
    maxPerPerson: Number(draft.maxPerPerson) || 99,
    tiers: [],
    arrivalCountries: draft.countries,
    shippingCountries: template.shippingCountries
      .filter((country) => draft.countries.includes(country.code as never))
      .map((country) => ({ ...country, peopleCount: 0, quantity: 0 })),
    fundingPeriod: `${formatShort(today)} ~ ${formatShort(deadline)}`,
    shipStartDate: formatFullDate(draft.shippingDate) || tr("미정"),
    goodsSummary: [draft.size, draft.material].filter(Boolean).join(" · ") || "-",
    goodsInfo,
    kStory: { title: tr("이 굿즈에 담긴 한국 이야기"), body: draft.kStory || "-" },
    likeCount: 0,
    shareCount: 0,
    boardingNumber: undefined,
    myQuantity: undefined,
    waitingCount: undefined,
    waitNumber: undefined,
    reviewSummary: { ...template.reviewSummary, totalCount: 0 },
    reviews: [],
    inquiries: [],
  };
};
