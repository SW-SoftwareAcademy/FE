import { ChevronDown, CircleHelp, EllipsisVertical, ThumbsUp } from "lucide-react-native";
import { Image } from "expo-image";
import { Fragment } from "react";
import { Pressable, ScrollView, View } from "react-native";
import type { ArtistReview, ReviewScore } from "@/features/artistProfile/types";
import useMyArtistReviews from "@/features/review/hooks/useMyArtistReviews";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

function ReviewItem({ review, artistName }: { review: ArtistReview; artistName: string }) {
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
            탑승한 배 {review.boardedCount} · 후기 {review.reviewCount}
          </Text>
        </View>
        <Pressable hitSlop={8} accessibilityLabel="더보기">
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
      <Text className="mt-3 text-[14px] leading-[21px]">{review.content}</Text>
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
          <Text className="text-[12px] text-sub">지난 공동제작 · {artistName}</Text>
        </View>
      </View>
      <View className="mt-3 flex-row items-center justify-between">
        <Text className="text-[12px] text-sub">{review.createdAt}</Text>
        <View className="flex-row items-center gap-1">
          <ThumbsUp size={14} color={colors.sub} />
          <Text className="text-[12px] text-sub">도움돼요 {review.helpfulCount}</Text>
        </View>
      </View>
    </View>
  );
}

interface ReviewsTabProps {
  reviewSummary: { totalCount: number; scores: ReviewScore[] };
  reviews: ArtistReview[];
  artistName: string;
  artistId?: string;
}

export default function ReviewsTab({
  reviewSummary: baseSummary,
  reviews: baseReviews,
  artistName,
  artistId,
}: ReviewsTabProps) {
  const myReviews = useMyArtistReviews(artistId);
  const reviews = [...myReviews, ...baseReviews];
  const reviewSummary = { ...baseSummary, totalCount: baseSummary.totalCount + myReviews.length };
  return (
    <View className="px-5 pt-6">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Text className="font-bold text-[18px]">이전 공동제작 후기</Text>
          <Text className="font-bold text-[18px] text-coral">{reviewSummary.totalCount}</Text>
        </View>
        <Pressable className="flex-row items-center gap-1" hitSlop={6}>
          <Text className="text-[12px] text-sub">운영정책</Text>
          <CircleHelp size={16} color={colors.sub} />
        </Pressable>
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
          <ReviewItem review={review} artistName={artistName} />
        </Fragment>
      ))}
      <Pressable className="items-center py-3">
        <Text className="font-medium text-[13px] text-navy">
          후기 {reviewSummary.totalCount}개 모두 보기
        </Text>
      </Pressable>
    </View>
  );
}
