import { Image } from "expo-image";
import { View } from "react-native";
import type { ArtistShip } from "@/features/artistProfile/types";
import Text from "@/shared/components/ui/Text";

export default function PastShipRow({ ship }: { ship: ArtistShip }) {
  return (
    <View className="flex-row items-center gap-3 px-5 py-2">
      <Image
        source={ship.image}
        style={{ width: 44, height: 44, borderRadius: 8 }}
        contentFit="cover"
      />
      <View className="flex-1">
        <Text className="font-medium text-[15px]" numberOfLines={1}>
          {ship.title}
        </Text>
        <Text className="text-[12px] text-sub">{ship.departedLabel}</Text>
      </View>
      <View className="rounded-md bg-[#E4EBDF] px-2 py-0.5">
        <Text className="font-bold text-[12px] text-[#4F6B4E]">출항 완료</Text>
      </View>
    </View>
  );
}
