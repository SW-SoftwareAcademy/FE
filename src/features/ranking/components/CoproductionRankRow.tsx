import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import RankBadge from "@/features/ranking/components/RankBadge";
import type { CoproductionRankEntry } from "@/features/ranking/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

export default function CoproductionRankRow({ entry }: { entry: CoproductionRankEntry }) {
  const t = useT();
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/coproductions/[coproductionId]",
          params: { coproductionId: entry.id },
        })
      }
      className="flex-row items-center gap-3 px-5 py-2"
    >
      <RankBadge rank={entry.rank} change={entry.change} />
      <Image
        source={entry.image}
        style={{ width: 62, height: 62, borderRadius: 8 }}
        contentFit="cover"
      />
      <View className="flex-1">
        <Text className="font-medium text-[15px]" numberOfLines={1}>
          {entry.title}
        </Text>
        <Text className="text-[12px] text-sub">{entry.artistName}</Text>
        <Text className="font-bold text-[13px] text-navy">
          {entry.achievementRate !== undefined
            ? `${entry.achievementRate}%`
            : t("{{current}}/{{goal}}개", {
                current: entry.currentQuantity,
                goal: entry.goalQuantity,
              })}{" "}
          {t("· 마감 D-{{n}}", { n: entry.dDay })}
        </Text>
      </View>
    </Pressable>
  );
}
