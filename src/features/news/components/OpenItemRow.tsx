import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import OpenItemKindLabel from "@/features/news/components/OpenItemKindLabel";
import type { OpenItem } from "@/features/news/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

const describe = (item: OpenItem) =>
  item.kind === "survey"
    ? `${item.artistName} · ${item.respondentCount}명이 ${item.requestedQuantity}개를 원해요`
    : `${item.artistName} · ${item.currentQuantity} / ${item.goalQuantity}개`;

function OpenItemAction({ item }: { item: OpenItem }) {
  if (item.kind === "survey" && item.responded) {
    return (
      <View className="flex-row items-center">
        <Text className="font-medium text-[12px] text-navy">응답 완료</Text>
        <ChevronRight size={18} color={colors.sub} />
      </View>
    );
  }

  if (item.kind === "recruiting" && item.boardingNumber) {
    return (
      <View className="flex-row items-center">
        <Text className="font-medium text-[12px] text-coral">
          탑승 중 · No.{item.boardingNumber}
        </Text>
        <ChevronRight size={18} color={colors.sub} />
      </View>
    );
  }

  return (
    <View className="h-8 items-center justify-center rounded-full border border-navy px-3">
      <Text className="font-medium text-[13px] text-navy">
        {item.kind === "survey" ? "응답하기" : "탑승하기"}
      </Text>
    </View>
  );
}

export default function OpenItemRow({ item }: { item: OpenItem }) {
  return (
    <Pressable className="h-[76px] flex-row items-center gap-3.5 px-5">
      <View className="h-16 w-16 overflow-hidden rounded-[10px] bg-tint">
        <Image source={item.image} style={{ width: 64, height: 64 }} contentFit="contain" />
      </View>
      <View className="flex-1">
        <OpenItemKindLabel
          kind={item.kind}
          label={`${item.kind === "survey" ? "수요조사" : "모집 중"} · D-${item.dDay}`}
        />
        <Text className="font-bold text-[15px]" numberOfLines={1}>
          {item.title}
        </Text>
        <Text className="text-[13px] text-sub" numberOfLines={1}>
          {describe(item)}
        </Text>
      </View>
      <OpenItemAction item={item} />
    </Pressable>
  );
}
