import { router } from "expo-router";
import { Bell, ChevronDown, Menu, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ARTIST_NOTIFICATIONS } from "@/features/artistAccount/api/artistAccountMock";
import ModeSwitchSheet from "@/features/artistAccount/components/ModeSwitchSheet";
import useOwnerProfile from "@/features/artistAccount/hooks/useOwnerProfile";
import { useArtistAccountStore } from "@/features/artistAccount/store/artistAccountStore";
import ProfileHeader from "@/features/artistProfile/components/ProfileHeader";
import ProfileSkeleton from "@/features/artistProfile/components/ProfileSkeleton";
import ProfileTabs from "@/features/artistProfile/components/ProfileTabs";
import useArtistBoatsQuery from "@/features/artistProfile/hooks/useArtistBoatsQuery";
import useArtistPostsQuery from "@/features/artistProfile/hooks/useArtistPostsQuery";
import useArtistReviewsQuery from "@/features/artistProfile/hooks/useArtistReviewsQuery";
import type { ProfileTab } from "@/features/artistProfile/types";
import useMyTickets from "@/features/ticket/hooks/useMyTickets";
import { FanTabContent } from "@/screens/ArtistProfile/ArtistProfile";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { isNearBottom } from "@/shared/lib/scroll";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

export default function ArtistAccount() {
  const t = useT();
  // 로그인 회원의 작가 ID 기준 서버 프로필 (예시 데이터 없음)
  const { profile, owner, artistId } = useOwnerProfile();
  const readIds = useArtistAccountStore((state) => state.readNotificationIds);
  const { tickets } = useMyTickets();
  const [tab, setTab] = useState<ProfileTab>("posts");
  const [modeOpen, setModeOpen] = useState(false);
  const posts = useArtistPostsQuery(artistId, tab === "posts");
  const boats = useArtistBoatsQuery(artistId, profile?.artist.name ?? "", tab === "ships");
  const reviews = useArtistReviewsQuery(artistId, tab === "reviews");

  const loadMore = () => {
    const query = tab === "posts" ? posts : tab === "ships" ? boats : undefined;
    if (query?.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
  };

  const hasUnread = ARTIST_NOTIFICATIONS.some((item) => item.unread && !readIds.includes(item.id));
  const paymentWaiting = tickets.filter((ticket) => ticket.status === "paymentDue").length;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <View className="h-14 flex-row items-center justify-between px-5">
        <Pressable
          onPress={() => setModeOpen(true)}
          className="flex-row items-center gap-1.5"
          accessibilityRole="button"
          accessibilityLabel={t("모드 전환")}
        >
          <Text className="font-bold text-[18px]">{owner?.name ?? ""}</Text>
          <Text className="font-medium text-[13px] text-navy">작가 모드</Text>
          <ChevronDown size={18} color={colors.ink} />
        </Pressable>
        <View className="flex-row items-center gap-4">
          <Pressable
            onPress={() => router.push("/artist/notifications")}
            hitSlop={6}
            accessibilityLabel={t("알림")}
          >
            <Bell size={24} color={colors.ink} />
            {hasUnread && <View className="absolute right-0 top-0 h-2 w-2 rounded-full bg-terra" />}
          </Pressable>
          <Pressable
            onPress={() => router.push("/artist/menu")}
            hitSlop={6}
            accessibilityLabel={t("메뉴")}
          >
            <Menu size={24} color={colors.ink} />
          </Pressable>
        </View>
      </View>
      <ScrollView
        stickyHeaderIndices={[1]}
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}
        onScroll={(event) => {
          if (isNearBottom(event)) loadMore();
        }}
        scrollEventThrottle={200}
      >
        {profile && owner ? (
          <ProfileHeader
            artist={profile.artist}
            coverImage={profile.coverImage}
            onFollowed={() => {}}
            onPressProposal={() => {}}
            onPressChannel={() => router.push("/artist/channel")}
            channelLabel={t("연락 채널 · {{url}}", { url: owner.channelUrl })}
            actions={
              <View className="mt-4 flex-row gap-2">
                <Pressable
                  onPress={() => router.push("/artist/profile-edit")}
                  className="h-11 flex-1 items-center justify-center rounded-[10px] border border-line bg-card"
                  accessibilityRole="button"
                >
                  <Text className="font-bold text-[15px]">프로필 편집</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push("/artist/post/new")}
                  className="h-11 flex-1 flex-row items-center justify-center gap-1 rounded-[10px] bg-navy active:bg-navy-pressed"
                  accessibilityRole="button"
                  accessibilityLabel={t("게시물 올리기")}
                >
                  <Plus size={18} color="#FFFFFF" />
                  <Text className="font-bold text-[15px] text-white">게시물</Text>
                </Pressable>
              </View>
            }
          />
        ) : (
          <ProfileSkeleton />
        )}
        <ProfileTabs value={tab} onChange={setTab} />
        {profile ? (
          <FanTabContent
            tab={tab}
            artistId={artistId}
            artistName={profile.artist.name}
            about={profile.about}
            posts={posts}
            boats={boats}
            reviews={reviews}
          />
        ) : (
          <View />
        )}
      </ScrollView>
      <ModeSwitchSheet
        visible={modeOpen}
        paymentWaitingCount={paymentWaiting}
        onClose={() => setModeOpen(false)}
        onSelectFan={() => {
          setModeOpen(false);
          router.push({ pathname: "/artist/switching", params: { to: "fan" } });
        }}
      />
    </SafeAreaView>
  );
}
