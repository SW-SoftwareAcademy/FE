import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Camera, X } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import type { ImageAsset } from "@/shared/types/image";
import { useT } from "@/shared/i18n";

interface PhotoPickerProps<T extends ImageAsset> {
  max: number;
  value: T[];
  onChange: (value: T[]) => void;
  // 저장된 사진을 보여주기만 할 때 (추가·삭제 버튼 숨김)
  readOnly?: boolean;
}

export default function PhotoPicker<T extends ImageAsset>({
  max,
  value,
  onChange,
  readOnly = false,
}: PhotoPickerProps<T>) {
  const t = useT();
  const remaining = max - value.length;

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
      onChange([...value, ...result.assets.map((asset) => asset.uri as T)].slice(0, max));
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 pt-1"
    >
      {!readOnly && (
        <Pressable
          onPress={pick}
          disabled={remaining <= 0}
          className="h-[76px] w-[76px] items-center justify-center rounded-[10px] border border-dashed border-line bg-card"
          accessibilityLabel={t("사진 추가")}
        >
          <Camera size={22} color={remaining > 0 ? colors.sub : colors.line} />
          <Text className="mt-1 text-[12px] text-sub">
            {value.length}/{max}
          </Text>
        </Pressable>
      )}
      {value.map((photo, index) => (
        <View key={`${index}-${String(photo)}`}>
          <Image
            source={typeof photo === "string" ? { uri: photo } : photo}
            contentFit="cover"
            style={{ width: 76, height: 76, borderRadius: 10, backgroundColor: colors.tint }}
          />
          {index === 0 && (
            <View className="absolute bottom-0 left-0 right-0 items-center rounded-b-[10px] bg-[rgba(34,32,28,0.6)] py-0.5">
              <Text className="text-[11px] text-white">대표</Text>
            </View>
          )}
          {!readOnly && (
            <Pressable
              onPress={() => onChange(value.filter((_, i) => i !== index))}
              hitSlop={6}
              className="absolute right-1 top-1 h-5 w-5 items-center justify-center rounded-full bg-[rgba(34,32,28,0.7)]"
              accessibilityLabel={t("사진 삭제")}
            >
              <X size={12} color="#FFFFFF" />
            </Pressable>
          )}
        </View>
      ))}
    </ScrollView>
  );
}
