import { ChevronDown, EllipsisVertical, ThumbsUp } from "lucide-react-native";
import { Image } from "expo-image";
import { Fragment } from "react";
import { Pressable, ScrollView, View } from "react-native";
import type { ArtistReview, ReviewSummary } from "@/features/artistProfile/types";
import useMyArtistReviews from "@/features/review/hooks/useMyArtistReviews";
import Text from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

function HelpfulButton({
  review,
  onToggle,
}: {
  review: ArtistReview;
  onToggle?: (review: ArtistReview) => void;
}) {
  const t = useT();
  const color = review.helpful ? colors.navy : colors.sub;
  const content = (
    <>
      <ThumbsUp size={14} color={color} fill={review.helpful ? colors.navy : "transparent"} />
      <Text className={`text-[12px] ${review.helpful ? "text-navy" : "text-sub"}`}>
        {t("도움돼요 {{count}}", { count: review.helpfulCount })}
      </Text>
    </>
  );

  if (!onToggle || review.mine) {
    return <View className="flex-row items-center gap-1">{content}</View>;
  }

  return (
    <Pressable
      onPress={() => onToggle(review)}
      className="flex-row items-center gap-1"
      hitSlop={8}
      accessibilityRole="button"
      accessibilityState={{ selected: review.helpful }}
    >
      {content}
    </Pressable>
  );
}

function ReviewItem({
  review,
  artistName,
  onToggleHelpful,
}: {
  review: ArtistReview;
  artistName: string;
  onToggleHelpful?: (review: ArtistReview) => void;
}) {
  const t = useT();
  return (
    <View className="py-5">
      <View className="flex-row items-center gap-3">
        <View className="h-8 w-8 rounded-full bg-tint" />
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text className="font-bold text-[14px]">{review.nickname}</Text>
            {review.mine && (
              <View className="rounded bg-[#EEF0F7] px-1.5 py-px">
                <Text className="font-bold text-[11px] text-navy">내 후기</Text>
              </View>
            )}
          </View>
          <Text className="text-[12px] text-sub">
            {t("탑승한 배 {{boarded}} · 후기 {{reviews}}", {
              boarded: review.boardedCount,
              reviews: review.reviewCount,
            })}
          </Text>
        </View>
        <Pressable hitSlop={8} accessibilityLabel={t("더보기")}>
          <EllipsisVertical size={18} color={colors.sub} />
        </Pressable>
      </View>
      <View className="mt-3 flex-row flex-wrap gap-x-3 rounded-lg bg-tint/60 px-3 py-2">
        {review.scores.map((score) => (
          <Text key={score.label} className="text-[12px] text-sub">
            {score.label} <Text className="font-bold text-[12px]">{score.value}</Text>
          </Text>
        ))}
      </View>
      <View className="mt-3">
        <TranslatedText
          className="text-[14px] leading-[21px]"
          text={review.content}
          original={review.contentOriginal}
        />
      </View>
      {review.photos && review.photos.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 pt-3"
        >
          {review.photos.map((uri) => (
            <Image
              key={uri}
              source={{ uri }}
              style={{ width: 72, height: 72, borderRadius: 8 }}
              contentFit="cover"
            />
          ))}
        </ScrollView>
      )}
      <View className="mt-3 flex-row items-center gap-2.5">
        <Image
          source={review.goodsImage}
          style={{ width: 36, height: 36, borderRadius: 6 }}
          contentFit="cover"
        />
        <View>
          <Text className="font-bold text-[13px]">{review.goodsTitle}</Text>
          <Text className="text-[12px] text-sub">
            {t("지난 공동제작 · {{name}}", { name: artistName })}
          </Text>
        </View>
      </View>
      <View className="mt-3 flex-row items-center justify-between">
        <Text className="text-[12px] text-sub">{review.createdAt}</Text>
        <HelpfulButton review={review} onToggle={onToggleHelpful} />
      </View>
    </View>
  );
}

interface ReviewsTabProps {
  // 공동제작 상세에서는 그 공동제작 후기라 제목을 바꾼다
  title?: string;
  reviewSummary: ReviewSummary;
  reviews: ArtistReview[];
  artistName: string;
  artistId?: string;
  // 서버 후기일 때만 넘긴다 (도움돼요·다음 페이지)
  onToggleHelpful?: (review: ArtistReview) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export default function ReviewsTab({
  title = "이전 공동제작 후기",
  reviewSummary: baseSummary,
  reviews: baseReviews,
  artistName,
  artistId,
  onToggleHelpful,
  onLoadMore,
  hasMore = true,
}: ReviewsTabProps) {
  const t = useT();
  const myReviews = useMyArtistReviews(artistId);
  const reviews = [...myReviews, ...baseReviews];
  const reviewSummary = { ...baseSummary, totalCount: baseSummary.totalCount + myReviews.length };
  return (
    <View className="px-5 pt-6">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Text className="font-bold text-[18px]">{title}</Text>
          <Text className="font-bold text-[18px] text-coral">{reviewSummary.totalCount}</Text>
        </View>
      </View>
      <View className="mt-4 gap-3 border-b border-line pb-5">
        {reviewSummary.scores.map((score) => (
          <View key={score.key} className="flex-row items-center">
            <Text className="w-[72px] text-[13px] text-sub">{score.label}</Text>
            <Text className="w-[86px] font-bold text-[13px]">{score.value}</Text>
            <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <View
                className="h-full rounded-full bg-coral"
                style={{ width: `${score.percent}%` }}
              />
            </View>
            <Text className="ml-3 w-10 text-right text-[12px] text-sub">{score.percent}%</Text>
            <ChevronDown size={16} color={colors.sub} style={{ marginLeft: 4 }} />
          </View>
        ))}
      </View>
      {reviews.map((review, index) => (
        <Fragment key={review.id}>
          {index > 0 && <View className="h-px bg-line" />}
          <ReviewItem review={review} artistName={artistName} onToggleHelpful={onToggleHelpful} />
        </Fragment>
      ))}
      {hasMore && reviewSummary.totalCount > 0 && (
        <Pressable onPress={onLoadMore} className="items-center py-3">
          <Text className="font-medium text-[13px] text-navy">
            {t("후기 {{count}}개 모두 보기", { count: reviewSummary.totalCount })}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
