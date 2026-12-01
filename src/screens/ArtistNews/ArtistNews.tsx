import { router } from "expo-router";
import { Fragment } from "react";
import { Pressable, ScrollView, View } from "react-native";
import SuggestedArtistRow from "@/features/artist/components/SuggestedArtistRow";
import useSuggestedArtistsQuery from "@/features/artist/hooks/useSuggestedArtistsQuery";
import FollowingStories from "@/features/news/components/FollowingStories";
import NewsBanner from "@/features/news/components/NewsBanner";
import NewsFeedSkeleton from "@/features/news/components/NewsFeedSkeleton";
import NewsPostItem from "@/features/news/components/NewsPostItem";
import OpenItemRow from "@/features/news/components/OpenItemRow";
import useNewsFeedQuery from "@/features/news/hooks/useNewsFeedQuery";
import type { NewsPost } from "@/features/news/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import CenterButton from "@/shared/components/ui/CenterButton";
import EmptyState from "@/shared/components/ui/EmptyState";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { isWithinHours } from "@/shared/lib/format";
import { isNearBottom } from "@/shared/lib/scroll";
import { useT } from "@/shared/i18n";

const emptyTiger = require("@/assets/images/main/news/empty-tiger.webp");

function NewsSectionHeader({
  title,
  actionLabel,
  onPress,
}: {
  title: string;
  actionLabel: string;
  onPress?: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between px-5">
      <Text className="font-bold text-[17px]">{title}</Text>
      <Pressable onPress={onPress} hitSlop={8}>
        <Text className="font-medium text-[13px] text-muted">{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

function EmptyFollowing() {
  const { data: artists = [] } = useSuggestedArtistsQuery(5);

  return (
    <View className="pt-7">
      <EmptyState
        image={emptyTiger}
        imageWidth={111}
        imageHeight={118}
        title="아직 팔로우한 작가가 없어요"
        description={"마음에 드는 작가를 팔로우 하고 나와 맞는 작품을\n만나보세요"}
      />
      <View className="mt-7 flex-row items-end justify-between px-5">
        <Text className="font-bold text-[16px]">이런 작가는 어때요?</Text>
        <Pressable onPress={() => router.push("/artists")} hitSlop={8}>
          <Text className="text-[13px] text-muted">더보기</Text>
        </Pressable>
      </View>
      <View className="mt-2 gap-1">
        {artists.map((artist) => (
          <SuggestedArtistRow key={artist.id} artist={artist} />
        ))}
      </View>
    </View>
  );
}

const groupPosts = (posts: NewsPost[]) => [
  { label: "오늘", posts: posts.filter((post) => isWithinHours(post.createdAt, 24)) },
  { label: "이번 주", posts: posts.filter((post) => !isWithinHours(post.createdAt, 24)) },
];

export default function ArtistNews() {
  const t = useT();
  const { data, error, isPending, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useNewsFeedQuery();

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}
      showsVerticalScrollIndicator={false}
      onScroll={(event) => {
        if (isNearBottom(event) && hasNextPage && !isFetchingNextPage) fetchNextPage();
      }}
      scrollEventThrottle={200}
    >
      {/* 맨 위 배너 (Figma 작가소식 메인화면) · 팔로우 전후 모두 */}
      <NewsBanner />
      {isPending ? (
        <NewsFeedSkeleton />
      ) : !data ? (
        <View className="items-center gap-4 px-5 pt-16">
          <Text className="text-center text-[14px] text-sub">
            {getApiErrorMessage(error, "소식을 불러오지 못했어요")}
          </Text>
          <CenterButton label="다시 시도" onPress={() => refetch()} />
        </View>
      ) : data.followingCount === 0 ? (
        <EmptyFollowing />
      ) : (
        <View className="pt-[27px]">
          <FollowingStories stories={data.stories} />
          {data.openItems.length > 0 && (
            <View className="mt-8">
              <NewsSectionHeader
                title="지금 열려 있어요"
                actionLabel={t("{{n}}개 모두 보기", { n: data.openItemTotalCount })}
              />
              <View className="mt-2.5 gap-3">
                {data.openItems.map((item) => (
                  <OpenItemRow key={item.id} item={item} />
                ))}
              </View>
            </View>
          )}
          <View className="mt-9">
            <NewsSectionHeader title="작가 소식" actionLabel="소식 모두 보기" />
            {groupPosts(data.posts).map(
              (group) =>
                group.posts.length > 0 && (
                  <Fragment key={group.label}>
                    <Text className="mb-3 mt-3 px-5 font-medium text-[13px] text-sub">
                      {group.label}
                    </Text>
                    {group.posts.map((post) => (
                      <NewsPostItem key={post.id} post={post} />
                    ))}
                  </Fragment>
                ),
            )}
            {!hasNextPage && (
              <Text className="px-5 text-[13px] text-sub">최근 7일 소식을 모두 확인했어요</Text>
            )}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
