import { Image } from "expo-image";
import { useState } from "react";
import { FlatList, useWindowDimensions, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import type { ImageAsset } from "@/shared/types/image";

const GALLERY_HEIGHT = 300;

interface DetailGalleryProps {
  images: ImageAsset[];
  firstImageFit: "cover" | "contain";
}

export default function DetailGallery({ images, firstImageFit }: DetailGalleryProps) {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);

  return (
    <View>
      <View className="bg-tint">
        <FlatList
          horizontal
          pagingEnabled
          data={images}
          keyExtractor={(_, index) => String(index)}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={64}
          onScroll={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
          renderItem={({ item, index }) => (
            <Image
              source={item}
              style={{ width, height: GALLERY_HEIGHT }}
              contentFit={index === 0 ? firstImageFit : "cover"}
              transition={150}
            />
          )}
        />
        <View className="absolute right-[17px] top-3.5 h-5 min-w-[35px] items-center justify-center rounded-full bg-[rgba(34,32,28,0.6)] px-2">
          <Text className="text-[12px] text-white">
            {page + 1}/{images.length}
          </Text>
        </View>
      </View>
      <View className="mt-3 flex-row justify-center gap-1">
        {images.map((_, index) => (
          <View
            key={index}
            className={`h-1.5 w-1.5 rounded-full ${index === page ? "bg-navy" : "bg-[#D6D2C8]"}`}
          />
        ))}
      </View>
    </View>
  );
}
