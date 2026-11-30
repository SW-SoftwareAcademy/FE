import { router } from "expo-router";
import { Pressable, View } from "react-native";
import ArtistName from "@/features/artist/components/ArtistName";
import WorkThumbnails from "@/features/artist/components/WorkThumbnails";
import type { Artist } from "@/features/artist/types";
import FollowButton from "@/features/follow/components/FollowButton";
import Avatar from "@/shared/components/ui/Avatar";
import Text from "@/shared/components/ui/Text";
import { formatCount } from "@/shared/lib/format";
import { useT } from "@/shared/i18n";

export default function ArtistCard({ artist }: { artist: Artist }) {
  const t = useT();
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/artists/[artistId]", params: { artistId: artist.id } })
      }
      className="rounded-2xl border border-line bg-card p-4"
    >
      <View className="flex-row items-center gap-2">
        <Avatar source={artist.avatar} size={48} />
        <View className="flex-1">
          <ArtistName name={artist.name} romanizedName={artist.romanizedName} />
          <Text className="mt-0.5 text-[12px] text-sub" numberOfLines={1}>
            {artist.bio}
          </Text>
          <Text className="text-[12px] text-sub">
            {t("팔로워 {{followers}} · 진행 중인 배 {{count}}척", {
              followers: formatCount(artist.followerCount),
              count: artist.activeShipCount,
            })}
          </Text>
        </View>
        <FollowButton
          artistId={artist.id}
          artistName={artist.name}
          following={artist.following}
          variant="check"
        />
      </View>
      <View className="mt-3">
        <WorkThumbnails works={artist.works} />
      </View>
    </Pressable>
  );
}
