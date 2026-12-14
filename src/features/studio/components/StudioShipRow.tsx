import { Image } from "expo-image";
import { Pressable, View } from "react-native";
import StudioStatusPill from "@/features/studio/components/StudioStatusPill";
import { STUDIO_STATUS_LABEL, STUDIO_STATUS_TONE } from "@/features/studio/constants";
import type { StudioShip } from "@/features/studio/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

interface StudioShipRowProps {
  ship: StudioShip;
  onPressDetail: () => void;
}

export default function StudioShipRow({ ship, onPressDetail }: StudioShipRowProps) {
  const t = useT();
  const tone = STUDIO_STATUS_TONE[ship.status];
  const label = STUDIO_STATUS_LABEL[ship.status];

  return (
    <View className="flex-row items-center py-4">
      <Image source={ship.image} style={{ width: 72, height: 72, borderRadius: 10 }} />
      <View className="ml-4 flex-1">
        <View className="flex-row gap-1">
          <StudioStatusPill label={label} bg={tone.bg} color={tone.text} />
          {ship.decisionRequired && (
            <StudioStatusPill
              label="결정 필요"
              bg={STUDIO_STATUS_TONE.failed.bg}
              color={STUDIO_STATUS_TONE.failed.text}
            />
          )}
        </View>
        <Text className="mt-1 font-bold text-[15px]" numberOfLines={1}>
          {ship.title}
        </Text>
        <View className="mt-0.5 flex-row items-center gap-2">
          <Text className="font-bold text-[13px]">{ship.summary}</Text>
          <Text className="flex-1 text-[13px] text-sub" numberOfLines={1}>
            {ship.detail}
          </Text>
        </View>
        <View className="mt-1 h-1 overflow-hidden rounded-sm bg-[#EFE9DC]">
          <View
            className="h-full rounded-sm"
            style={{
              width: `${Math.round(Math.min(ship.progress, 1) * 100)}%`,
              backgroundColor: tone.bar,
            }}
          />
        </View>
      </View>
      <Pressable
        onPress={onPressDetail}
        className="ml-4 h-[34px] items-center justify-center rounded-full bg-[#EFE9DC] px-3"
        accessibilityRole="button"
        accessibilityLabel={t("{{title}} 상세보기", { title: ship.title })}
      >
        <Text className="font-medium text-[13px]">상세보기</Text>
      </Pressable>
    </View>
  );
}
