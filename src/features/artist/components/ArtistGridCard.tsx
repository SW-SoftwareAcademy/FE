import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { getGridWorks } from "@/features/artist/api/artistMock";
import ArtistName from "@/features/artist/components/ArtistName";
import WorkThumbnails from "@/features/artist/components/WorkThumbnails";
import type { Artist } from "@/features/artist/types";
import FollowButton from "@/features/follow/components/FollowButton";
import Avatar from "@/shared/components/ui/Avatar";
import Text from "@/shared/components/ui/Text";
import { formatCount } from "@/shared/lib/format";

export default function ArtistGridCard({ artist }: { artist: Artist }) {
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
          <Text className="text-[12px] text-sub">팔로워 {formatCount(artist.followerCount)}</Text>
        </View>
      </View>
      <Text className="mt-1 font-bold text-[12px] text-navy">
        진행 중인 배 {artist.activeShipCount}척
      </Text>
      <View className="my-3">
        <WorkThumbnails works={getGridWorks(artist)} radius={4} gap={4} />
      </View>
      <FollowButton artistId={artist.id} artistName={artist.name} variant="block" />
    </Pressable>
  );
}
