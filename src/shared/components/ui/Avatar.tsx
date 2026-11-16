import { Image } from "expo-image";
import { View } from "react-native";
import type { ImageAsset } from "@/shared/types/image";

type AvatarRing = "navy" | "coral" | "line";

interface AvatarProps {
  source: ImageAsset;
  size: number;
  ring?: AvatarRing;
}

const RING_CLASS: Record<AvatarRing, string> = {
  navy: "border-2 border-navy",
  coral: "border-2 border-coral",
  line: "border border-line",
};

export default function Avatar({ source, size, ring }: AvatarProps) {
  if (!ring) {
    return (
      <Image
        source={source}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        contentFit="cover"
        transition={150}
      />
    );
  }

  const outer = size + 8;

  return (
    <View
      className={`items-center justify-center ${RING_CLASS[ring]}`}
      style={{ width: outer, height: outer, borderRadius: outer / 2 }}
    >
      <Image
        source={source}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        contentFit="cover"
        transition={150}
      />
    </View>
  );
}
