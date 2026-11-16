import { View } from "react-native";
import Text from "@/shared/components/ui/Text";
import VerifiedBadge from "@/shared/components/ui/VerifiedBadge";

interface ArtistNameProps {
  name: string;
  verified?: boolean;
  romanizedName?: string;
}

export default function ArtistName({ name, verified = false, romanizedName }: ArtistNameProps) {
  return (
    <View className="flex-row items-center gap-1">
      <Text className="font-bold text-[15px]">{name}</Text>
      {verified && <VerifiedBadge />}
      {romanizedName && <Text className="ml-1 text-[12px] text-sub">[{romanizedName}]</Text>}
    </View>
  );
}
