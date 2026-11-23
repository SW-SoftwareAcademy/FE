import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Camera, X } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import { REVIEW_PHOTO_MAX } from "@/features/review/constants";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

interface ReviewPhotoPickerProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export default function ReviewPhotoPicker({ value, onChange }: ReviewPhotoPickerProps) {
  const remaining = REVIEW_PHOTO_MAX - value.length;

  const pick = async () => {
    if (remaining <= 0) return;

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      useToastStore.getState().show("사진 보관함 접근을 허용해 주세요");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.8,
    });

    if (!result.canceled) {
      onChange([...value, ...result.assets.map((asset) => asset.uri)].slice(0, REVIEW_PHOTO_MAX));
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 pt-1"
    >
      <Pressable
        onPress={pick}
        disabled={remaining <= 0}
        className="h-[76px] w-[76px] items-center justify-center rounded-[10px] border border-dashed border-line bg-card"
        accessibilityLabel="사진 추가"
      >
        <Camera size={22} color={remaining > 0 ? colors.sub : colors.line} />
        <Text className="mt-1 text-[12px] text-sub">
          {value.length}/{REVIEW_PHOTO_MAX}
        </Text>
      </Pressable>
      {value.map((uri, index) => (
        <View key={uri}>
          <Image
            source={{ uri }}
            contentFit="cover"
            style={{ width: 76, height: 76, borderRadius: 10, backgroundColor: colors.tint }}
          />
          {index === 0 && (
            <View className="absolute bottom-0 left-0 right-0 items-center rounded-b-[10px] bg-[rgba(34,32,28,0.6)] py-0.5">
              <Text className="text-[11px] text-white">대표</Text>
            </View>
          )}
          <Pressable
            onPress={() => onChange(value.filter((item) => item !== uri))}
            hitSlop={6}
            className="absolute right-1 top-1 h-5 w-5 items-center justify-center rounded-full bg-[rgba(34,32,28,0.7)]"
            accessibilityLabel="사진 삭제"
          >
            <X size={12} color="#FFFFFF" />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
