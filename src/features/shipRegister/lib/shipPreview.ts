import { formatFullDate, remainingLabel } from "@/features/coproduction/lib/deadline";
import type { CoproductionDetail } from "@/features/coproduction/types";
import type { ShipDraft } from "@/features/shipRegister/types";
import { toDateKey } from "@/shared/lib/dateKey";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { tr } from "@/shared/i18n";
import { daysUntil } from "@/shared/lib/deadline";
import { formatWon } from "@/shared/lib/currency";
import type { ImageAsset } from "@/shared/types/image";

export interface PreviewArtist {
  id?: string;
  name: string;
  avatar?: ImageAsset;
  verified?: boolean;
}

// "2026-12-14" → "2026.12.14" · "12.14"
const dotDate = (key: string) => key.replaceAll("-", ".");
const shortDotDate = (key: string) => key.slice(5).replace("-", ".");

// 등록 폼 상태 하나로 팬 상세 미리보기를 만든다 (예시 사진 · 고정값 없이 입력값만).
// 금액은 등록 요청과 같은 원화 단가 · 목표 금액으로, 다른 화면과 같은 ₩ 표기를 쓴다
export const draftToPreview = (
  draft: ShipDraft,
  artist: PreviewArtist,
  now: Date = new Date(),
): CoproductionDetail => {
  const price = Number(draft.price) || 0;
  const target = Number(draft.targetAmount) || 0;
  const today = toDateKey(now);
  const deadline = draft.deadline;
  const countries = draft.countries.map((code) => tr(COUNTRY_LABEL[code]));
  const goodsInfo = [
    { label: tr("크기"), value: draft.size.trim() },
    { label: tr("소재"), value: draft.material.trim() },
    { label: tr("구성"), value: draft.composition.trim() },
  ].filter((row) => row.value);
  const goalText = formatWon(target);
  // 사진이 없으면 실제 상세와 같은 빈 이미지
  const images: ImageAsset[] = draft.photos.length > 0 ? draft.photos : [""];

  return {
    id: "preview",
    status: "recruiting",
    title: draft.title.trim() || tr("굿즈 이름"),
    artistId: artist.id ?? "",
    artistName: artist.name,
    artistAvatar: artist.avatar,
    artistVerified: artist.verified ?? false,
    image: images[0],
    imageFit: "cover",
    images,
    price,
    priceText: formatWon(price),
    currentQuantity: 0,
    // 목표는 금액 기준이고 개수는 예상치 (목표 금액 ÷ 단가)
    goalQuantity: price > 0 ? Math.ceil(target / price) : 0,
    fundedAmount: 0,
    goalAmount: target,
    fundedText: formatWon(0),
    goalText,
    achievementRate: 0,
    // 공통 D-day 계산 (KST 달력 날짜 차이)
    daysLeft: deadline ? Math.max(0, daysUntil(deadline, now) ?? 0) : 0,
    // 마감일을 아직 안 골랐으면 '미정'
    remainingLabel: deadline ? remainingLabel(deadline, now) : tr("미정"),
    createdAt: today,
    participantCount: 0,
    maxPerPerson: Number(draft.maxPerPerson) || 0,
    tiers: [],
    arrivalCountries: draft.countries,
    // 나라별 배송비는 서버가 정해 아직 없다 (나라 이름만)
    shippingSummary: countries.join("·"),
    shippingDescription:
      countries.length > 0
        ? tr("{{countries}} 주문을 합쳐 {{goal}}이 모이면 출항해요 · 지금 {{n}}개", {
            countries: countries.join("·"),
            goal: tr("목표 금액 {{amount}}", { amount: goalText }),
            n: 0,
          })
        : "",
    shippingCountries: [],
    shippingNotes: "",
    fundingPeriod: deadline ? `${dotDate(today)} ~ ${shortDotDate(deadline)}` : "",
    paymentSummary: "목표 달성 시 결제",
    paymentNotes: "목표 금액을 넘겨도 마감까지 탑승할 수 있어요",
    shipStartDate: formatFullDate(draft.shippingDate) || tr("미정"),
    goodsSummary: draft.size.trim() || draft.material.trim(),
    goodsInfo,
    kStory: { title: tr("이 굿즈에 담긴 한국 이야기"), body: draft.kStory.trim() },
    likeCount: 0,
    shareCount: 0,
    reviewSummary: { totalCount: 0, scores: [] },
    reviews: [],
    inquiries: [],
  };
};
