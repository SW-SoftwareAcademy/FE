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

export default function ArtistGridCard({ artist }: { artist: Artist }) {
  const t = useT();
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/artists/[artistId]", params: { artistId: artist.id } })
      }
      className="flex-1 rounded-2xl border border-line bg-card p-3"
    >
      <View className="flex-row items-center gap-2">
        <Avatar source={artist.avatar} size={40} />
        <View className="flex-1">
          <ArtistName name={artist.name} verified={artist.verified} />
          <Text className="text-[12px] text-sub">
            {t("팔로워 {{followers}}", { followers: formatCount(artist.followerCount) })}
          </Text>
        </View>
      </View>
      <Text className="mt-1 font-bold text-[12px] text-navy">
        {t("진행 중인 배 {{count}}척", { count: artist.activeShipCount })}
      </Text>
      <View className="my-3">
        <WorkThumbnails works={artist.works} radius={4} gap={4} />
      </View>
      <FollowButton
        artistId={artist.id}
        artistName={artist.name}
        following={artist.following}
        variant="block"
      />
    </Pressable>
  );
}
