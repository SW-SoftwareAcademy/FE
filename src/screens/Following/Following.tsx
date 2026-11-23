import { router } from "expo-router";
import { Bell, BellOff } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ARTIST_BY_ID } from "@/features/artist/api/artistMock";
import type { Artist } from "@/features/artist/types";
import { useFollowStore } from "@/features/follow/store/followStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Avatar from "@/shared/components/ui/Avatar";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import VerifiedBadge from "@/shared/components/ui/VerifiedBadge";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function FollowingRow({ artist }: { artist: Artist }) {
  const alertOn = useFollowStore((state) => !state.alertOffIds.includes(artist.id));
  const { toggleAlert, toggleFollow } = useFollowStore.getState();
  const showToast = useToastStore((state) => state.show);

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/artists/[artistId]", params: { artistId: artist.id } })
      }
      className="flex-row items-center gap-3 border-b border-line py-3"
    >
      <Avatar source={artist.avatar} size={44} />
      <View className="flex-1">
        <View className="flex-row items-center gap-1">
          <Text className="font-bold text-[16px]">{artist.name}</Text>
          {artist.verified && <VerifiedBadge size={15} />}
        </View>
        <Text className="mt-0.5 text-[12px] text-sub">
          {artist.activeShipCount > 0
            ? `진행 중인 배 ${artist.activeShipCount}척`
            : "다음 배를 준비 중이에요"}
        </Text>
      </View>
      <Pressable
        onPress={() => {
          toggleAlert(artist.id);
          showToast(
            alertOn
              ? `${artist.name} 작가 알림을 껐어요`
              : `${artist.name} 작가 소식을 알려드릴게요`,
          );
        }}
        hitSlop={8}
        accessibilityLabel={alertOn ? "알림 끄기" : "알림 켜기"}
      >
        {alertOn ? (
          <Bell size={22} color={colors.navy} fill={colors.navy} />
        ) : (
          <BellOff size={22} color={colors.sub} />
        )}
      </Pressable>
      <Pressable
        onPress={() => {
          toggleFollow(artist.id);
          showToast(`${artist.name} 작가 팔로우를 취소했어요`, {
            label: "되돌리기",
            onPress: () => toggleFollow(artist.id),
          });
        }}
        className="h-8 items-center justify-center rounded-full border border-navy px-3.5"
      >
        <Text className="font-bold text-[13px] text-navy">팔로잉</Text>
      </Pressable>
    </Pressable>
  );
}

export default function Following() {
  const followingIds = useFollowStore((state) => state.followingIds);
  const artists = followingIds
    .map((id) => ARTIST_BY_ID[id])
    .filter((artist): artist is Artist => artist !== undefined);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title={`팔로잉 작가 ${artists.length}`} />
      {artists.length === 0 ? (
        <View className="flex-1 items-center justify-center px-5 pb-20">
          <Text className="font-bold text-[17px]">아직 팔로우한 작가가 없어요</Text>
          <Text className="mt-1.5 text-[13px] text-sub">
            작가를 팔로우하면 새 배 소식을 먼저 알려드려요
          </Text>
          <Button
            label="작가 둘러보기"
            className="mt-6 w-[200px]"
            onPress={() => router.navigate("/artists")}
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          {artists.map((artist) => (
            <FollowingRow key={artist.id} artist={artist} />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
