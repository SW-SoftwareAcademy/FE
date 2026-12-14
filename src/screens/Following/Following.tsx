import { router } from "expo-router";
import { Bell, BellOff } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useMyFollowings, { type FollowingArtist } from "@/features/follow/hooks/useMyFollowings";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { changeFollow } from "@/features/follow/lib/changeFollow";
import { useUpdateFollowNotifications } from "@/shared/api/generated/artist/artist";
import BackHeader from "@/shared/components/layout/BackHeader";
import Avatar from "@/shared/components/ui/Avatar";
import CenterButton from "@/shared/components/ui/CenterButton";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import VerifiedBadge from "@/shared/components/ui/VerifiedBadge";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

// 토스트 '되돌리기': 실제로 다시 팔로우한다. 실패하면 changeFollow 가 화면 상태를 되돌린다
// (취소 뒤 목록에서 줄이 사라져도 처리되도록 컴포넌트 밖에서 부른다)
const undoUnfollow = (artistId: number) =>
  changeFollow(artistId, true).catch((error) =>
    useToastStore
      .getState()
      .show(getApiErrorMessage(error, "팔로우를 되돌리지 못했어요. 잠시 후 다시 시도해 주세요")),
  );

function FollowingRow({ artist }: { artist: FollowingArtist }) {
  const [alertOn, setAlertOn] = useState(artist.alertOn);
  const t = useT();
  const showToast = useToastStore((state) => state.show);
  const updateAlert = useUpdateFollowNotifications();
  const [unfollowPending, setUnfollowPending] = useState(false);
  const { artistId, name } = artist;

  // 작가별 알림은 새 공동제작·제작 소식을 함께 켜고 끈다 (실패하면 되돌림)
  const toggleAlert = () => {
    const next = !alertOn;
    setAlertOn(next);
    updateAlert.mutate(
      { artistId, data: { newProject: next, productionUpdate: next } },
      {
        onSuccess: () =>
          showToast(
            t(next ? "{{name}} 작가 소식을 알려드릴게요" : "{{name}} 작가 알림을 껐어요", { name }),
          ),
        onError: (error) => {
          setAlertOn(!next);
          showToast(getApiErrorMessage(error, "알림 설정을 바꾸지 못했어요"));
        },
      },
    );
  };

  // 프로필·탐색·랭킹과 같은 팔로우 상태를 쓰도록 공용 changeFollow 로 보낸다
  const cancelFollow = () => {
    if (unfollowPending) return;
    setUnfollowPending(true);
    changeFollow(artistId, false)
      .then(() =>
        showToast(t("{{name}} 작가 팔로우를 취소했어요", { name }), {
          label: "되돌리기",
          onPress: () => void undoUnfollow(artistId),
        }),
      )
      .catch((error) => showToast(getApiErrorMessage(error, "팔로우를 취소하지 못했어요")))
      .finally(() => setUnfollowPending(false));
  };

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/artists/[artistId]", params: { artistId: String(artistId) } })
      }
      className="flex-row items-center gap-3 border-b border-line py-3"
    >
      {artist.avatarUrl ? (
        <Avatar source={artist.avatarUrl} size={44} />
      ) : (
        <View className="h-11 w-11 rounded-full bg-line" />
      )}
      <View className="flex-1">
        <View className="flex-row items-center gap-1">
          <Text className="font-bold text-[16px]">{name}</Text>
          {artist.verified && <VerifiedBadge size={15} />}
          {artist.hasNewPost && <View className="h-1.5 w-1.5 rounded-full bg-coral" />}
        </View>
        <Text className="mt-0.5 text-[12px] text-sub">
          {artist.activeShipCount > 0
            ? t("진행 중인 배 {{count}}척", { count: artist.activeShipCount })
            : "다음 배를 준비 중이에요"}
        </Text>
      </View>
      <Pressable
        onPress={toggleAlert}
        disabled={updateAlert.isPending}
        hitSlop={8}
        accessibilityLabel={t(alertOn ? "알림 끄기" : "알림 켜기")}
      >
        {alertOn ? (
          <Bell size={22} color={colors.navy} fill={colors.navy} />
        ) : (
          <BellOff size={22} color={colors.sub} />
        )}
      </Pressable>
      <Pressable
        onPress={cancelFollow}
        disabled={unfollowPending}
        className="h-8 items-center justify-center rounded-full border border-navy px-3.5"
      >
        <Text className="font-bold text-[13px] text-navy">팔로잉</Text>
      </Pressable>
    </Pressable>
  );
}

function EmptyFollowing() {
  return (
    <View className="flex-1 items-center justify-center px-5 pb-20">
      <Text className="font-bold text-[17px]">아직 팔로우한 작가가 없어요</Text>
      <Text className="mt-1.5 text-[13px] text-sub">
        작가를 팔로우하면 새 배 소식을 먼저 알려드려요
      </Text>
      <CenterButton
        label="작가 둘러보기"
        className="mt-6"
        onPress={() => router.navigate("/artists")}
      />
    </View>
  );
}

export default function Following() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useMyFollowings();
  const t = useT();
  const artists = data?.artists ?? [];

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title={t("팔로잉 작가 {{count}}", { count: data?.total ?? 0 })} />
      {isPending ? (
        <ActivityIndicator className="pt-20" color={colors.sub} />
      ) : isError ? (
        <QueryErrorView error={error} onRetry={() => refetch()} />
      ) : artists.length === 0 ? (
        <EmptyFollowing />
      ) : (
        <FlatList
          data={artists}
          keyExtractor={(item) => String(item.artistId)}
          renderItem={({ item }) => <FollowingRow artist={item} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator className="py-4" color={colors.sub} />
            ) : undefined
          }
        />
      )}
    </SafeAreaView>
  );
}
