import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import OpenItemKindLabel from "@/features/news/components/OpenItemKindLabel";
import type { LinkedItem } from "@/features/news/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

export default function LinkedItemCard({ item }: { item: LinkedItem }) {
  return (
    <Pressable
      onPress={
        item.kind === "survey"
          ? () =>
              router.push({ pathname: "/surveys/[surveyId]", params: { surveyId: item.targetId } })
          : () =>
              router.push({
                pathname: "/coproductions/[coproductionId]",
                params: { coproductionId: item.targetId },
              })
      }
      className="h-16 flex-row items-center gap-2.5 rounded-xl border border-line px-2.5"
    >
      <View className="h-11 w-11 overflow-hidden rounded-lg bg-tint">
        <Image
          source={item.image}
          style={{ width: 44, height: 44 }}
          contentFit={item.kind === "survey" ? "contain" : "cover"}
        />
      </View>
      <View className="flex-1">
        <OpenItemKindLabel kind={item.kind} label={item.label} />
        <Text className="font-bold text-[14px]" numberOfLines={1}>
          {item.title}
        </Text>
      </View>
      <Text className="font-medium text-[13px] text-navy">{item.actionLabel}</Text>
      <ChevronRight size={16} color={colors.sub} />
    </Pressable>
  );
}
