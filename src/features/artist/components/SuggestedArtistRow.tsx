import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import ArtistName from "@/features/artist/components/ArtistName";
import type { Artist } from "@/features/artist/types";
import FollowButton from "@/features/follow/components/FollowButton";
import Avatar from "@/shared/components/ui/Avatar";
import Text from "@/shared/components/ui/Text";

export default function SuggestedArtistRow({ artist }: { artist: Artist }) {
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/artists/[artistId]", params: { artistId: artist.id } })
      }
      className="flex-row items-center gap-3 px-5 py-1.5"
    >
      <Avatar source={artist.avatar} size={44} />
      <View className="flex-1">
        <ArtistName name={artist.name} verified={artist.verified} />
        <Text className="text-[12px] text-sub" numberOfLines={1}>
          {artist.bio}
        </Text>
      </View>
      <Image
        source={artist.works[2] ?? artist.works[0]}
        style={{ width: 44, height: 44, borderRadius: 8 }}
        contentFit="cover"
      />
      <View className="w-[76px]">
        <FollowButton
          artistId={artist.id}
          artistName={artist.name}
          following={artist.following}
          variant="block"
        />
      </View>
    </Pressable>
  );
}
