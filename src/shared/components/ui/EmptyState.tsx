import { Image } from "expo-image";
import type { ReactNode } from "react";
import { View } from "react-native";
import Text from "@/shared/components/ui/Text";
import type { ImageAsset } from "@/shared/types/image";

interface EmptyStateProps {
  image: ImageAsset;
  imageWidth: number;
  imageHeight: number;
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({
  image,
  imageWidth,
  imageHeight,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <View className="items-center px-5">
      <Image
        source={image}
        style={{ width: imageWidth, height: imageHeight }}
        contentFit="contain"
      />
      <Text className="mt-4 text-center font-bold text-[17px]">{title}</Text>
      {description && (
        <Text className="mt-1.5 text-center text-[13px] leading-5 text-sub">{description}</Text>
      )}
      {action && <View className="mt-6">{action}</View>}
    </View>
  );
}
