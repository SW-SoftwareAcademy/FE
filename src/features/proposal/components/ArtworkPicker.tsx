import { Image } from "expo-image";
import { Check, Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { CUSTOM_ARTWORK_ID } from "@/features/proposal/constants";
import type { ProposalArtwork } from "@/features/proposal/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface ArtworkPickerProps {
  artworks: ProposalArtwork[];
  value?: string;
  onChange: (artworkId: string | undefined) => void;
}

function SelectedMark() {
  return (
    <View className="absolute right-1 top-1 h-[18px] w-[18px] items-center justify-center rounded-full bg-navy">
      <Check size={12} color="#FFFFFF" strokeWidth={3} />
    </View>
  );
}

export default function ArtworkPicker({ artworks, value, onChange }: ArtworkPickerProps) {
  const t = useT();
  const customSelected = value === CUSTOM_ARTWORK_ID;
  // 선택 항목이라 고른 것을 다시 누르면 선택을 푼다
  const toggle = (artworkId: string) => onChange(value === artworkId ? undefined : artworkId);

  return (
    <View className="flex-row justify-between">
      {artworks.map((artwork) => {
        const selected = artwork.id === value;

        return (
          <Pressable
            key={artwork.id}
            onPress={() => toggle(artwork.id)}
            className={`h-16 w-16 overflow-hidden rounded-[10px] ${selected ? "border-2 border-navy" : ""} ${
              artwork.image ? "" : "justify-center border border-line bg-card px-1"
            }`}
            accessibilityLabel={artwork.label || t("작품")}
            accessibilityState={{ selected }}
          >
            {artwork.image ? (
              <Image
                source={artwork.image}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
            ) : (
              // 사진 없는 게시물은 내용 요약을 칸 안에 보여 준다
              <Text className="text-center text-[11px] text-sub" numberOfLines={3}>
                {artwork.label}
              </Text>
            )}
            {selected && <SelectedMark />}
          </Pressable>
        );
      })}
      <Pressable
        onPress={() => toggle(CUSTOM_ARTWORK_ID)}
        className={`h-16 w-16 items-center justify-center rounded-[10px] bg-card ${
          customSelected ? "border-2 border-navy" : "border border-dashed border-line"
        }`}
        accessibilityLabel={t("직접 입력")}
        accessibilityState={{ selected: customSelected }}
      >
        <Plus size={20} color={colors.sub} />
        <Text className="mt-0.5 font-medium text-[12px] text-sub">직접 입력</Text>
        {customSelected && <SelectedMark />}
      </Pressable>
    </View>
  );
}
