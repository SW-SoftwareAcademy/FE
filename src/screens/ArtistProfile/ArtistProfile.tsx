import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ARTIST_BY_ID } from "@/features/artist/api/artistMock";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";

export default function ArtistProfile() {
  const { artistId } = useLocalSearchParams<{ artistId: string }>();
  const artist = ARTIST_BY_ID[artistId?.split("-")[0] ?? ""];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title={artist?.name ?? "작가"} />
      <View className="flex-1 items-center justify-center">
        <Text className="text-[14px] text-sub">작가 프로필은 준비 중이에요</Text>
      </View>
    </SafeAreaView>
  );
}
