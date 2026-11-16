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

export default function UpcomingArtistCard({ artist }: { artist: Artist }) {
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/artists/[artistId]", params: { artistId: artist.id } })
      }
      className="w-[236px] rounded-2xl border border-line bg-card px-4 pb-4 pt-4"
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-row items-center gap-1.5">
          <Avatar source={artist.avatar} size={40} />
          <View>
            <ArtistName name={artist.name} verified={artist.verified} />
            <Text className="text-[12px] text-sub">팔로워 {formatCount(artist.followerCount)}</Text>
          </View>
        </View>
        <FollowButton artistId={artist.id} artistName={artist.name} />
      </View>
      <Text className="mt-2.5 font-bold text-[12px] text-navy">
        진행 중인 배 {artist.activeShipCount}척
      </Text>
      <View className="mt-3">
        <WorkThumbnails works={getGridWorks(artist)} radius={6} gap={4} />
      </View>
    </Pressable>
  );
}
