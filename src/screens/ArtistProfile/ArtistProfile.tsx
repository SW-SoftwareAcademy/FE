import { router, useLocalSearchParams } from "expo-router";
import { Share2 } from "lucide-react-native";
import { type ComponentRef, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ViewModeToggle from "@/features/artist/components/ViewModeToggle";
import type { ArtistViewMode } from "@/features/artist/types";
import AboutTab from "@/features/artistProfile/components/AboutTab";
import ChannelSheet from "@/features/artistProfile/components/ChannelSheet";
import ExternalChannelDialog from "@/features/artistProfile/components/ExternalChannelDialog";
import FollowAlertSheet from "@/features/artistProfile/components/FollowAlertSheet";
import PostGrid from "@/features/artistProfile/components/PostGrid";
import PostListItem from "@/features/artistProfile/components/PostListItem";
import ProfileHeader from "@/features/artistProfile/components/ProfileHeader";
import ProfileSkeleton from "@/features/artistProfile/components/ProfileSkeleton";
import ProfileTabs from "@/features/artistProfile/components/ProfileTabs";
import ReviewsTab from "@/features/artistProfile/components/ReviewsTab";
import ShipsTab from "@/features/artistProfile/components/ShipsTab";
import useArtistBoatsQuery from "@/features/artistProfile/hooks/useArtistBoatsQuery";
import useArtistDetailQuery from "@/features/artistProfile/hooks/useArtistDetailQuery";
import useArtistPostsQuery from "@/features/artistProfile/hooks/useArtistPostsQuery";
import useArtistReviewsQuery from "@/features/artistProfile/hooks/useArtistReviewsQuery";
import useReviewHelpfulMutation from "@/features/artistProfile/hooks/useReviewHelpfulMutation";
import type {
  ArtistPost,
  ArtistProfileResponse,
  ArtistReview,
  ExternalChannel,
  ProfileTab,
} from "@/features/artistProfile/types";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { toServerId } from "@/shared/api/serverId";
import BackHeader from "@/shared/components/layout/BackHeader";
import CenterButton from "@/shared/components/ui/CenterButton";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { isNearBottom } from "@/shared/lib/scroll";
import { shareMessage } from "@/shared/lib/share";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

function PostsTab({ posts, artistId }: { posts: ArtistPost[]; artistId: string }) {
  const [viewMode, setViewMode] = useState<ArtistViewMode>("list");

  return (
    <View>
      <View className="px-5 pb-6 pt-3">
        <View className="self-start">
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
        </View>
      </View>
      {viewMode === "list" ? (
        posts.map((post) => <PostListItem key={post.id} post={post} artistId={artistId} />)
      ) : (
        <PostGrid posts={posts} artistId={artistId} />
      )}
    </View>
  );
}

// 작가 모드 내 작가 페이지(목 프로필)가 쓰는 탭 내용. 팬 화면은 아래 탭마다 서버에서 불러온다
export function TabContent({ tab, profile }: { tab: ProfileTab; profile: ArtistProfileResponse }) {
  if (tab === "posts") return <PostsTab posts={profile.posts} artistId={profile.artist.id} />;
  if (tab === "ships") return <ShipsTab ships={profile.ships} surveys={profile.surveys} />;
  if (tab === "reviews") {
    return (
      <ReviewsTab
        reviewSummary={profile.reviewSummary}
        reviews={profile.reviews}
        artistName={profile.artist.name}
      />
    );
  }

  return <AboutTab about={profile.about} />;
}

function TabSkeleton() {
  return (
    <View className="px-5 pt-4">
      <View className="flex-row gap-2">
        {[74, 78, 62, 80].map((width) => (
          <Skeleton key={width} width={width} height={32} radius={16} />
        ))}
      </View>
      <View className="mt-8 flex-row justify-between">
        <Skeleton width={44} height={8} radius={4} />
        <Skeleton width={106} height={8} radius={4} />
      </View>
      <View className="mt-5">
        <Skeleton height={120} radius={12} />
      </View>
    </View>
  );
}

function TabMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View className="items-center gap-4 px-5 pt-12">
      <Text className="text-center text-[14px] text-sub">{message}</Text>
      {onRetry && <CenterButton label="다시 시도" onPress={onRetry} />}
    </View>
  );
}

interface FanTabsProps {
  tab: ProfileTab;
  artistId: string;
  artistName: string;
  about: ArtistProfileResponse["about"];
  posts: ReturnType<typeof useArtistPostsQuery>;
  boats: ReturnType<typeof useArtistBoatsQuery>;
  reviews: ReturnType<typeof useArtistReviewsQuery>;
}

function FanTabContent({ tab, artistId, artistName, about, posts, boats, reviews }: FanTabsProps) {
  const helpful = useReviewHelpfulMutation(artistId);

  if (tab === "about") return <AboutTab about={about} />;

  const query = tab === "posts" ? posts : tab === "ships" ? boats : reviews;
  if (query.isPending) return <TabSkeleton />;
  if (query.isError && !query.data) {
    return (
      <TabMessage
        message={getApiErrorMessage(query.error, "목록을 불러오지 못했어요")}
        onRetry={() => query.refetch()}
      />
    );
  }

  if (tab === "posts") {
    if (!posts.data?.length) return <TabMessage message="아직 올린 게시물이 없어요" />;
    return <PostsTab posts={posts.data} artistId={artistId} />;
  }

  if (tab === "ships") {
    return <ShipsTab ships={boats.data?.ships ?? []} surveys={boats.data?.surveys ?? []} />;
  }

  const toggleHelpful = (review: ArtistReview) => {
    const reviewId = toServerId(review.id);
    if (reviewId === undefined || helpful.isPending) return;
    if (!requireLogin("로그인하고 후기에 공감해요")) return;

    helpful.mutate({ reviewId, helpful: !review.helpful });
  };

  return (
    <ReviewsTab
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

export default function ArtistProfile() {
  const { artistId = "", tab: tabParam } = useLocalSearchParams<{
    artistId: string;
    tab?: string;
  }>();
  const { data, error, isError, refetch } = useArtistDetailQuery(artistId);
  const [tab, setTab] = useState<ProfileTab>(tabParam === "ships" ? "ships" : "posts");
  const [channelOpen, setChannelOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [externalChannel, setExternalChannel] = useState<ExternalChannel | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  // 탭 줄 위치 (헤더 높이). '앱 안에서 소통하기' 를 고르면 게시물 탭으로 내려 준다
  const tabsY = useRef(0);

  const t = useT();
  const posts = useArtistPostsQuery(artistId, tab === "posts");
  const boats = useArtistBoatsQuery(artistId, data?.artist.name ?? "", tab === "ships");
  const reviews = useArtistReviewsQuery(artistId, tab === "reviews");

  // 게시물·나룻배 탭은 바닥에 닿으면 다음 페이지 (후기는 "모두 보기" 버튼)
  const loadMore = () => {
    const query = tab === "posts" ? posts : tab === "ships" ? boats : undefined;
    if (query?.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
  };

  // 아직 목 데이터인 화면(랭킹 등)에서 목 id 로 들어오면 서버에서 찾을 수 없다
  const isUnknownArtist = toServerId(artistId) === undefined;
  if (isUnknownArtist || (isError && !data)) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
        <BackHeader title="" />
        <TabMessage
          message={
            isUnknownArtist
              ? "작가 정보를 찾을 수 없어요"
              : getApiErrorMessage(error, "작가 정보를 불러오지 못했어요")
          }
          onRetry={isUnknownArtist ? undefined : () => refetch()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader
        title=""
        right={
          <Pressable
            onPress={() =>
              data &&
              shareMessage(t("JOGAKBO에서 {{name}} 작가를 만나 보세요", { name: data.artist.name }))
            }
            hitSlop={8}
            accessibilityLabel={t("공유")}
          >
            <Share2 size={22} color={colors.ink} />
          </Pressable>
        }
      />
      <ScrollView
        ref={scrollRef}
        stickyHeaderIndices={[1]}
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}
        onScroll={(event) => {
          if (isNearBottom(event)) loadMore();
        }}
        scrollEventThrottle={200}
      >
        <View onLayout={(event) => (tabsY.current = event.nativeEvent.layout.height)}>
          {data ? (
            <ProfileHeader
              artist={data.artist}
              coverImage={data.coverImage}
              onFollowed={() => setAlertOpen(true)}
              onPressChannel={() => setChannelOpen(true)}
              onPressProposal={() => {
                if (!requireLogin("로그인하고 굿즈를 제안해요")) return;
                router.push({
                  pathname: "/proposal/[artistId]",
                  params: { artistId: data.artist.id },
                });
              }}
            />
          ) : (
            <ProfileSkeleton />
          )}
        </View>
        <ProfileTabs value={tab} onChange={setTab} />
        {data ? (
          <FanTabContent
            tab={tab}
            artistId={artistId}
            artistName={data.artist.name}
            about={data.about}
            posts={posts}
            boats={boats}
            reviews={reviews}
          />
        ) : (
          <TabSkeleton />
        )}
      </ScrollView>
      {data && (
        <>
          <ChannelSheet
            visible={channelOpen}
            onClose={() => setChannelOpen(false)}
            artistName={data.artist.name}
            channels={data.channels}
            onSelectExternal={(channel) => {
              setChannelOpen(false);
              setExternalChannel(channel);
            }}
            // 앱 안 소통 = 작가 게시물(공지)과 팬 댓글이 있는 게시물 탭
            onSelectInApp={() => {
              setChannelOpen(false);
              setTab("posts");
              scrollRef.current?.scrollTo({ y: tabsY.current, animated: true });
            }}
          />
          <ExternalChannelDialog
            channel={externalChannel}
            artistName={data.artist.name}
            onClose={() => setExternalChannel(null)}
          />
          <FollowAlertSheet
            key={alertOpen ? "open" : "closed"}
            visible={alertOpen}
            onClose={() => setAlertOpen(false)}
            artistName={data.artist.name}
            artistId={data.artist.id}
            initial={data.followNotification}
          />
        </>
      )}
    </SafeAreaView>
  );
}
