import { Pressable, View } from "react-native";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import ReviewsTab from "@/features/artistProfile/components/ReviewsTab";
import useArtistReviewsQuery from "@/features/artistProfile/hooks/useArtistReviewsQuery";
import useReviewHelpfulMutation from "@/features/artistProfile/hooks/useReviewHelpfulMutation";
import type { ArtistReview } from "@/features/artistProfile/types";
import { toProjectId } from "@/features/coproduction/hooks/useCoproductionQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { toServerId } from "@/shared/api/serverId";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";

interface ProjectReviewsProps {
  projectId: string;
  artistId: string;
  artistName: string;
}

// 상세 화면 후기 탭: 작가 후기 중 이 공동제작 것만 서버에서 걸러 받는다
export default function ProjectReviews({ projectId, artistId, artistName }: ProjectReviewsProps) {
  const serverProjectId = toProjectId(projectId) || undefined;
  const reviews = useArtistReviewsQuery(artistId, serverProjectId !== undefined, serverProjectId);
  const helpful = useReviewHelpfulMutation(artistId, serverProjectId);

  if (reviews.isPending) {
    return (
      <View className="gap-3 px-5 pt-6">
        <Skeleton width={120} height={18} />
        <Skeleton height={96} radius={12} />
        <Skeleton height={96} radius={12} />
      </View>
    );
  }

  if (reviews.isError && !reviews.data) {
    return (
      <View className="items-center px-5 pt-10">
        <Text className="text-[14px] text-sub">
          {getApiErrorMessage(reviews.error, "후기를 불러오지 못했어요")}
        </Text>
        <Pressable onPress={() => reviews.refetch()} className="mt-3" hitSlop={8}>
          <Text className="font-medium text-[13px] text-navy underline">다시 시도</Text>
        </Pressable>
      </View>
    );
  }

  const toggleHelpful = (review: ArtistReview) => {
    const reviewId = toServerId(review.id);
    if (reviewId === undefined || helpful.isPending) return;
    if (!requireLogin("로그인하고 후기에 공감해요")) return;

    helpful.mutate({ reviewId, helpful: !review.helpful });
  };

  // 앱에만 저장된 내 후기는 어느 공동제작 것인지 몰라 artistId 를 넘기지 않는다
  return (
    <ReviewsTab
      title="이 공동제작 후기"
      reviewSummary={reviews.data?.summary ?? { totalCount: 0, scores: [] }}
      reviews={reviews.data?.reviews ?? []}
      artistName={artistName}
      onToggleHelpful={toggleHelpful}
      onLoadMore={() => {
        if (!reviews.isFetchingNextPage) reviews.fetchNextPage();
      }}
      hasMore={reviews.hasNextPage}
    />
  );
}
