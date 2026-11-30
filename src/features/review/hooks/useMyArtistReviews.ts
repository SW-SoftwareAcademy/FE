import { useMemo } from "react";
import type { ArtistReview } from "@/features/artistProfile/types";
import { REVIEW_QUESTIONS } from "@/features/review/constants";
import { useReviewStore } from "@/features/review/store/reviewStore";
import { tr } from "@/shared/i18n";

const MY_NICKNAME = "나루터지기";

const formatDate = (iso: string) => {
  const date = new Date(iso);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
};

export default function useMyArtistReviews(artistId?: string): ArtistReview[] {
  const reviews = useReviewStore((state) => state.reviews);

  return useMemo(() => {
    if (!artistId) return [];
    const mine = Object.entries(reviews).filter(([, review]) => review.artistId === artistId);

    return mine.map(([ticketId, review]) => ({
      id: `mine-${ticketId}`,
      nickname: tr("{{name}} (나)", { name: MY_NICKNAME }),
      boardedCount: 1,
      reviewCount: mine.length,
      scores: REVIEW_QUESTIONS.map((question) => ({
        label: question.label,
        value: review[question.key],
      })),
      content: review.content,
      goodsTitle: review.goodsTitle,
      goodsImage: review.goodsImage,
      createdAt: formatDate(review.createdAt),
      helpfulCount: 0,
      photos: review.photos,
      mine: true,
    }));
  }, [artistId, reviews]);
}
