import { router, useLocalSearchParams } from "expo-router";
import { Share2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ViewModeToggle from "@/features/artist/components/ViewModeToggle";
import type { ArtistViewMode } from "@/features/artist/types";
import { requireLogin } from "@/features/auth/store/loginGateStore";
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
import useArtistProfileQuery from "@/features/artistProfile/hooks/useArtistProfileQuery";
import type {
  ArtistProfileResponse,
  ExternalChannel,
  ProfileTab,
} from "@/features/artistProfile/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { shareMessage } from "@/shared/lib/share";
import { colors } from "@/shared/theme/colors";

function PostsTab({ profile }: { profile: ArtistProfileResponse }) {
  const [viewMode, setViewMode] = useState<ArtistViewMode>("list");

  return (
    <View>
      <View className="px-5 pb-6 pt-3">
        <View className="self-start">
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
        </View>
      </View>
      {viewMode === "list" ? (
        profile.posts.map((post) => (
          <PostListItem key={post.id} post={post} artistId={profile.artist.id} />
        ))
      ) : (
        <PostGrid posts={profile.posts} artistId={profile.artist.id} />
      )}
    </View>
  );
}

export function TabContent({ tab, profile }: { tab: ProfileTab; profile: ArtistProfileResponse }) {
  if (tab === "posts") return <PostsTab profile={profile} />;
  if (tab === "ships") return <ShipsTab ships={profile.ships} surveys={profile.surveys} />;
  if (tab === "reviews") {
    return (
      <ReviewsTab
        reviewSummary={profile.reviewSummary}
        reviews={profile.reviews}
        artistName={profile.artist.name}
        artistId={profile.artist.id}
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

export default function ArtistProfile() {
  const { artistId = "", tab: tabParam } = useLocalSearchParams<{
    artistId: string;
    tab?: string;
  }>();
  const { data } = useArtistProfileQuery(artistId);
  const [tab, setTab] = useState<ProfileTab>(tabParam === "ships" ? "ships" : "posts");
  const [channelOpen, setChannelOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [externalChannel, setExternalChannel] = useState<ExternalChannel | null>(null);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader
        title=""
        right={
          <Pressable
            onPress={() =>
              data && shareMessage(`JOGAKBO에서 ${data.artist.name} 작가를 만나 보세요`)
            }
            hitSlop={8}
            accessibilityLabel="공유"
          >
            <Share2 size={22} color={colors.ink} />
          </Pressable>
        }
      />
      <ScrollView
        stickyHeaderIndices={[1]}
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}
      >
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
        <ProfileTabs value={tab} onChange={setTab} />
        {data ? <TabContent tab={tab} profile={data} /> : <TabSkeleton />}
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
          />
        </>
      )}
    </SafeAreaView>
  );
}
