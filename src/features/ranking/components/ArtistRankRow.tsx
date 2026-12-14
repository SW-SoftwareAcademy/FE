import { router } from "expo-router";
import { Pressable, View } from "react-native";
import ArtistName from "@/features/artist/components/ArtistName";
import FollowButton from "@/features/follow/components/FollowButton";
import RankBadge from "@/features/ranking/components/RankBadge";
import type { ArtistRankEntry } from "@/features/ranking/types";
import Avatar from "@/shared/components/ui/Avatar";
import Text from "@/shared/components/ui/Text";

interface ArtistRankRowProps {
  entry: ArtistRankEntry;
  showBio?: boolean;
}

export default function ArtistRankRow({ entry, showBio = true }: ArtistRankRowProps) {
  const { artist } = entry;

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/artists/[artistId]", params: { artistId: artist.id } })
      }
      className="flex-row items-center gap-3 px-5 py-2.5"
    >
      <RankBadge rank={entry.rank} change={entry.change} />
      <Avatar source={artist.avatar} size={40} />
      <View className="flex-1">
        <ArtistName name={artist.name} verified={artist.verified} />
        {showBio && (
          <Text className="text-[13px] text-sub" numberOfLines={1}>
            {artist.bio}
          </Text>
        )}
        <Text className="font-bold text-[12px] text-terra">▲ {entry.metricLabel}</Text>
      </View>
      <FollowButton artistId={artist.id} artistName={artist.name} following={artist.following} />
    </Pressable>
  );
}
