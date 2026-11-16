import { Image } from "expo-image";
import { View } from "react-native";
import type { ImageAsset } from "@/shared/types/image";

interface WorkThumbnailsProps {
  works: ImageAsset[];
  radius?: number;
  gap?: number;
}

export default function WorkThumbnails({ works, radius = 8, gap = 9 }: WorkThumbnailsProps) {
  return (
    <View className="flex-row" style={{ gap }}>
      {works.slice(0, 3).map((work, index) => (
        <Image
          key={index}
          source={work}
          style={{ flex: 1, aspectRatio: 1, borderRadius: radius }}
          contentFit="cover"
          transition={150}
        />
      ))}
    </View>
  );
}
